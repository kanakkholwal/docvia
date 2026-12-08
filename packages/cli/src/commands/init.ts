import { readFileSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { basename, dirname, join, relative, resolve } from "node:path";
import { performance } from "node:perf_hooks";
import {
	detectProject,
	FRAMEWORK_LABEL,
	type Framework,
	type Project,
} from "../init/detect";
import {
	dependenciesFor,
	installCommands,
	installDependencies,
} from "../init/install";
import {
	findConfig,
	findTailwindCss,
	type PatchResult,
	patchNextConfig,
	patchTailwindCss,
	patchViteConfig,
} from "../init/patch";
import {
	layoutTemplates,
	type PlannedFile,
	planComponents,
	planFiles,
	templateProblem,
} from "../init/scaffold";
import { runSteps, type Step } from "../init/steps";
import { c, fmtMs } from "../logger";
import { isPackageManager } from "../pm";
import * as ui from "../ui";

export interface InitOptions {
	readonly dir: string;
	readonly framework?: string;
	readonly pm?: string;
	/** `false` from `--no-install`: print the install commands instead of running them. */
	readonly install: boolean;
	/** Accept every detected default without prompting. */
	readonly yes: boolean;
	/** Overwrite files that already exist. */
	readonly force: boolean;
	/** A layout template from `templates/layouts`, e.g. `atlas`. */
	readonly template?: string;
}

const FRAMEWORKS = Object.keys(FRAMEWORK_LABEL) as Framework[];

const rel = (root: string, p: string) =>
	relative(root, p).split("\\").join("/") || ".";

function devUrl(project: Project): string {
	let script = "";
	try {
		const pkg = JSON.parse(
			readFileSync(join(project.root, "package.json"), "utf8"),
		);
		script = String(pkg.scripts?.dev ?? "");
	} catch {}
	const port =
		/--port[ =](\d+)|-p[ =](\d+)/.exec(script)?.slice(1).find(Boolean) ??
		(project.framework === "next" ? "3000" : "5173");
	return `http://localhost:${port}/docs`;
}

function patchConfig(
	project: Project,
	template?: string,
): PatchResult | undefined {
	if (project.framework === "standalone") return undefined;
	const kind = project.framework === "next" ? "next" : "vite";
	const file = findConfig(project.root, kind);
	if (!file) throw new Error(`no ${kind}.config file found in ${project.root}`);
	return kind === "next"
		? patchNextConfig(file)
		: patchViteConfig(file, { tailwind: template !== undefined });
}

async function chooseFramework(
	opts: InitOptions,
	detected: Framework,
): Promise<Framework> {
	if (opts.framework) {
		if (FRAMEWORKS.includes(opts.framework as Framework)) {
			return opts.framework as Framework;
		}
		ui.message(
			c.yellow(
				`Unknown --framework "${opts.framework}"; expected ${FRAMEWORKS.join(" | ")}.`,
			),
		);
	}
	if (opts.yes || detected !== "standalone") return detected;
	return ui.select({
		message: "No supported framework found. Set up",
		options: FRAMEWORKS.map((value) => ({
			value,
			label: FRAMEWORK_LABEL[value],
		})),
		initialValue: detected,
	});
}

/** `--template`, or a pick from the templates this framework supports when prompting is possible. */
async function chooseTemplate(
	opts: InitOptions,
	framework: Framework,
): Promise<string | undefined> {
	if (opts.template !== undefined) return opts.template || undefined;
	if (opts.yes || !ui.isInteractive()) return undefined;
	const available = layoutTemplates().filter(
		(t) => templateProblem(t.id, framework) === undefined,
	);
	if (available.length === 0) return undefined;
	const picked = await ui.select<string>({
		message: "Layout",
		options: [
			...available.map((t) => ({
				value: t.id,
				label: t.name,
				hint: t.description,
			})),
			{
				value: "",
				label: "Plain",
				hint: "Bare routes and a small docs.css to style yourself",
			},
		],
		initialValue: available[0]?.id,
	});
	return picked || undefined;
}

export async function runInit(opts: InitOptions): Promise<void> {
	const started = performance.now();
	ui.printBanner();
	ui.intro(c.bold("Add docs to your app"));

	try {
		const root = resolve(opts.dir);
		const detected = detectProject(root);
		const framework = await chooseFramework(opts, detected.framework);
		let project =
			framework === detected.framework
				? detected
				: detectProject(root, framework);
		if (opts.pm && isPackageManager(opts.pm)) {
			project = { ...project, pm: opts.pm, pmSource: "flag" };
		}

		const template = await chooseTemplate(opts, project.framework);
		const problem = template
			? templateProblem(template, project.framework)
			: undefined;
		if (problem) {
			ui.cancelOutro(problem);
			process.exitCode = 1;
			return;
		}
		const files = planFiles(project, template);
		const planned = template ? planComponents(project, template) : undefined;
		const components = planned?.components;
		const packages = planned?.packages ?? [];
		const conflictsIn = [
			...files,
			...(components ?? []).flatMap((x) => x.files),
		];
		const conflicts = conflictsIn.filter((f) => f.exists);
		ui.note(
			[
				`${c.dim("framework")}  ${FRAMEWORK_LABEL[project.framework]}`,
				`${c.dim("packages ")}  ${project.pm} ${c.dim(`(${project.pmSource})`)}`,
				`${c.dim("content  ")}  content/docs`,
				...(template ? [`${c.dim("template ")}  ${template}`] : []),
				`${c.dim("routes   ")}  ${project.framework === "standalone" ? "none" : `${rel(root, join(root, project.routesDir, "docs"))}/`}`,
			].join("\n"),
			basename(root),
		);

		if (!opts.yes && ui.isInteractive()) {
			const go = await ui.confirm({
				message: "Set it up?",
				initialValue: true,
			});
			if (!go) {
				ui.cancelOutro("Nothing written.");
				return;
			}
		}

		let overwrite = opts.force;
		if (conflicts.length > 0 && !overwrite && !opts.yes && ui.isInteractive()) {
			overwrite = await ui.confirm({
				message: `${conflicts.length} file(s) already exist. Overwrite them?`,
				initialValue: false,
			});
		}

		const written: string[] = [];
		const kept: string[] = [];
		const manual: string[] = [];
		const write = async (file: PlannedFile) => {
			if (file.exists && !overwrite) {
				kept.push(rel(root, file.path));
				return false;
			}
			await mkdir(dirname(file.path), { recursive: true });
			await writeFile(file.path, file.content);
			written.push(rel(root, file.path));
			return true;
		};

		// Decision (architecture): setup is a list of steps that report events, so each stage shows
		// its own progress and a template adds its component step without touching the others.
		const steps: Step[] = [
			{
				id: "files",
				title: template
					? `Writing the ${template} layout`
					: "Writing docs files",
				async run() {
					let n = 0;
					for (const file of files) if (await write(file)) n++;
					return `${n} file(s) written`;
				},
			},
		];
		if (components) {
			const list = components;
			steps.push({
				id: "components",
				title: "Adding components",
				async run(progress) {
					let n = 0;
					for (const component of list) {
						progress(component.name);
						for (const file of component.files) if (await write(file)) n++;
					}
					const names = list
						.filter((x) => x.name !== "theme")
						.map((x) => x.name);
					return `${names.length} components (${n} files): ${names.join(", ")}`;
				},
			});
		}
		steps.push({
			id: "config",
			title:
				project.framework === "next"
					? "Updating next.config"
					: "Updating vite.config",
			async run() {
				try {
					const patched = patchConfig(project, template);
					if (!patched?.code) return "already set up";
					await writeFile(patched.file, patched.code);
					written.push(`${rel(root, patched.file)} ${c.dim("(updated)")}`);
					return `updated ${rel(root, patched.file)}`;
				} catch (err) {
					manual.push(
						project.framework === "next"
							? `Wrap your Next config: ${c.brand("export default withDocvia()(config)")} from @docvia/build/next`
							: `Add ${c.brand("docvia()")}${template ? ` and ${c.brand("tailwindcss()")}` : ""} to your Vite plugins`,
						c.dim(`(${(err as Error).message})`),
					);
					return "needs a manual edit (see below)";
				}
			},
		});
		steps.push({
			id: "tailwind",
			title: "Checking Tailwind",
			async run() {
				const css = findTailwindCss(root, [
					...new Set([
						project.routesDir,
						project.srcDir,
						join(project.srcDir, "styles"),
					]),
				]);
				const tailwind = css
					? patchTailwindCss(css, join(root, "content"))
					: undefined;
				if (!tailwind?.code)
					return css ? "already skips content/" : "no Tailwind stylesheet";
				await writeFile(tailwind.file, tailwind.code);
				written.push(
					`${rel(root, tailwind.file)} ${c.dim("(Tailwind skips content/)")}`,
				);
				return `${rel(root, tailwind.file)} skips content/`;
			},
		});
		const deps = dependenciesFor(project.framework, template, packages);
		steps.push({
			id: "dependencies",
			title: `Installing ${[...deps.runtime, ...deps.dev].length} packages with ${project.pm}`,
			async run(progress) {
				if (!opts.install) {
					manual.push(
						...installCommands(project.pm, deps).map((cmd) => c.brand(cmd)),
					);
					return "skipped (--no-install)";
				}
				progress([...deps.runtime, ...deps.dev].join(", "));
				const t0 = performance.now();
				try {
					await installDependencies(root, project.pm, deps);
					return `installed in ${fmtMs(performance.now() - t0)}`;
				} catch (err) {
					process.exitCode = 1;
					manual.push(
						...installCommands(project.pm, deps).map((cmd) => c.brand(cmd)),
						c.dim((err as Error).message),
					);
					return c.yellow("install failed (see below)");
				}
			},
		});

		const spin = ui.spinner();
		await runSteps(steps, (event) => {
			if (event.type === "start") spin.start(event.title);
			else if (event.type === "progress")
				spin.update(`${event.title} ${c.dim(event.detail)}`);
			else if (event.type === "done")
				spin.stop(`${event.title}: ${c.dim(event.summary)}`);
			else spin.stop(`${event.title} failed`, false);
		});

		// Component files fold into one line per folder: listing 90 vendored files buries the rest.
		const isVendor = (f: string) => f.includes("/_template/vendor/");
		const vendored = written.filter(isVendor);
		const vendorDir = vendored[0]?.replace(/(\/_template\/vendor\/).*/, "$1");
		await ui.streamNote(
			[
				...written
					.filter((f) => !isVendor(f))
					.map((f) => `${c.green("+")} ${f}`),
				...(vendorDir
					? [
							`${c.green("+")} ${vendorDir} ${c.dim(`(${vendored.length} component files)`)}`,
						]
					: []),
				...kept.map((f) => `${c.dim(`= ${f} (kept, use --force to replace)`)}`),
			].join("\n"),
			`${written.length} file(s)`,
		);
		if (manual.length > 0) ui.note(manual.join("\n"), "Still to do");

		const run = project.pm === "npm" ? "npm run" : project.pm;
		const next =
			project.framework === "standalone"
				? `${c.brand(`${run} docvia dev`)}  ${c.dim("watch and rebuild content/docs")}`
				: `${c.brand(`${run} dev`)}  then open ${c.brand(devUrl(project))}`;
		ui.note(next, "Next");
		ui.outro(`Done in ${fmtMs(performance.now() - started)}`);
	} catch (err) {
		if (err instanceof ui.PromptCancelled) {
			ui.cancelOutro("Setup cancelled.");
			process.exitCode = 130;
			return;
		}
		throw err;
	}
}
