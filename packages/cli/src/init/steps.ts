/** What a running step reports; `init` renders these, tests and other front ends can listen too. */
export type StepEvent =
	| { readonly type: "start"; readonly id: string; readonly title: string }
	| {
			readonly type: "progress";
			readonly id: string;
			readonly title: string;
			readonly detail: string;
	  }
	| {
			readonly type: "done";
			readonly id: string;
			readonly title: string;
			readonly summary: string;
	  }
	| {
			readonly type: "fail";
			readonly id: string;
			readonly title: string;
			readonly error: Error;
	  };

export interface Step {
	readonly id: string;
	readonly title: string;
	/** Resolves to a one-line summary. Report sub-steps (one component, one package) with `progress`. */
	run(progress: (detail: string) => void): Promise<string>;
}

/** Runs steps in order, emitting events for each; the first failure stops the run and rethrows. */
export async function runSteps(
	steps: readonly Step[],
	emit: (event: StepEvent) => void,
): Promise<void> {
	for (const { id, title, run } of steps) {
		emit({ type: "start", id, title });
		try {
			const summary = await run((detail) =>
				emit({ type: "progress", id, title, detail }),
			);
			emit({ type: "done", id, title, summary });
		} catch (err) {
			const error = err instanceof Error ? err : new Error(String(err));
			emit({ type: "fail", id, title, error });
			throw error;
		}
	}
}
