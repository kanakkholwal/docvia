<script lang="ts">
import Seo from "#lib/components/site/seo.svelte";
import Section from "#lib/components/site/section.svelte";
import { Badge } from "#lib/components/ui/badge/index.ts";
import { Button } from "#lib/components/ui/button/index.ts";
import { CopyButton } from "#lib/components/ui/copy-button/index.ts";
import { catalog } from "#lib/templates/catalog.ts";
import { ArrowRight } from "@lucide/svelte";
</script>

<Seo title="Templates · docvia" description="Docs layouts you scaffold into your app with one command. Preview each on the same sample docs." />

<div class="mx-auto flex max-w-page flex-col gap-16 px-5 py-24 sm:px-10 sm:py-32 lg:px-16">
	<Section
		id="templates"
		title="templates."
		description="Layouts docvia scaffolds into your app. Every preview renders the same sample docs, so only the design changes."
	>
		<div class="grid gap-4 md:grid-cols-2">
			{#each catalog as template (template.id)}
				{@const command = `npx @docvia/cli init --template ${template.id}`}
				<article class="flex flex-col gap-5 rounded-2xl bg-well-rim p-6">
					<div class="flex items-start justify-between gap-4">
						<div class="flex flex-col gap-1.5">
							<h3 class="text-xl font-semibold text-ink">{template.name}</h3>
							<p class="text-pretty text-muted">{template.description}</p>
						</div>
						<div class="flex shrink-0 gap-1.5">
							{#each template.frameworks as framework (framework)}<Badge variant="secondary">{framework}</Badge>{/each}
						</div>
					</div>
					<div class="flex items-center gap-2 rounded-xl bg-canvas py-1.5 pr-1.5 pl-4 font-mono text-sm text-ink">
						<span class="min-w-0 flex-1 truncate">{command}</span>
						<CopyButton text={command} iconOnly class="bg-transparent" />
					</div>
					<div class="mt-auto">
						<Button href="/templates/{template.id}" class="group">
							Preview {template.name}
							<ArrowRight class="transition-transform group-hover:translate-x-0.5" />
						</Button>
					</div>
				</article>
			{/each}
		</div>
	</Section>
</div>
