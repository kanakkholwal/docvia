import { execSync } from "node:child_process";

/** Runs wrangler without logging, so the token never lands in a log file. */
function wranglerOutput(wrangler, args) {
	return execSync(`${wrangler} ${args}`, {
		encoding: "utf8",
		stdio: ["ignore", "pipe", "ignore"],
	});
}

/**
 * `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` (CI), else the local `wrangler login`.
 * The token needs Workers Scripts:Edit and Account Analytics:Read.
 */
export function credentials(wrangler) {
	const token =
		// biome-ignore lint/suspicious/noUndeclaredEnvVars: benchmarks do not run through turbo
		process.env.CLOUDFLARE_API_TOKEN ||
		wranglerOutput(wrangler, "auth token").trim().split("\n").at(-1).trim();
	// biome-ignore lint/suspicious/noUndeclaredEnvVars: benchmarks do not run through turbo
	let account = process.env.CLOUDFLARE_ACCOUNT_ID;
	if (!account) {
		const { accounts = [] } = JSON.parse(
			wranglerOutput(wrangler, "whoami --json"),
		);
		if (accounts.length !== 1) {
			throw new Error(
				`set CLOUDFLARE_ACCOUNT_ID: wrangler sees ${accounts.length} accounts`,
			);
		}
		account = accounts[0].id;
	}
	return { token, account };
}

// `scriptName_in` matches nothing for live Workers (checked 2026-12), so one query per name.
const INVOCATIONS = `query($account: String!, $name: String!, $from: Time!, $to: Time!) {
	viewer { accounts(filter: { accountTag: $account }) {
		workersInvocationsAdaptive(limit: 1, filter: { scriptName: $name, datetime_geq: $from, datetime_leq: $to }) {
			sum { requests errors }
			quantiles { cpuTimeP50 cpuTimeP99 wallTimeP50 wallTimeP99 }
		}
	} }
}`;

/**
 * CPU and wall time Cloudflare recorded for one Worker's invocations, in ms (µs precision).
 * Requests answered from static assets never invoke the Worker and are not counted.
 */
export async function invocations(name, { from, to }, { token, account }) {
	const res = await fetch("https://api.cloudflare.com/client/v4/graphql", {
		method: "POST",
		headers: {
			authorization: `Bearer ${token}`,
			"content-type": "application/json",
		},
		body: JSON.stringify({
			query: INVOCATIONS,
			variables: {
				account,
				name,
				from: from.toISOString(),
				to: to.toISOString(),
			},
		}),
	});
	const { data, errors } = await res.json();
	if (errors?.length) {
		throw new Error(
			`Workers Analytics: ${errors.map((e) => e.message).join("; ")}`,
		);
	}
	const row = data.viewer.accounts[0]?.workersInvocationsAdaptive[0];
	if (!row) return { requests: 0, errors: 0 };
	const ms = (us) => Math.round(us) / 1000;
	return {
		requests: row.sum.requests,
		errors: row.sum.errors,
		cpuP50: ms(row.quantiles.cpuTimeP50),
		cpuP99: ms(row.quantiles.cpuTimeP99),
		wallP50: ms(row.quantiles.wallTimeP50),
		wallP99: ms(row.quantiles.wallTimeP99),
	};
}
