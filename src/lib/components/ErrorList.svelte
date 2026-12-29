<script lang="ts">
	import { translate, useI18n, type Key } from '#lib/i18n/index.ts';
	import type { ParseError } from '#lib/schema/model.ts';

	let { errors }: { errors: ParseError[] } = $props();
	const i18n = useI18n();
</script>

<ul class="space-y-2.5">
	{#each errors as error, index (`${error.line}-${error.code}-${index}`)}
		<li class="flex flex-col gap-0.5 text-sm sm:flex-row sm:gap-3">
			<span class="shrink-0 text-ink/56 tabular-nums sm:w-20">{i18n.t('error.line', { line: error.line })}</span>
			<span class="text-danger">
				{translate(i18n.locale, `error.${error.code}` as Key, error.params)}
			</span>
		</li>
	{/each}
</ul>
