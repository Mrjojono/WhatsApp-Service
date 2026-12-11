<script lang="ts">
    /** Interrupteur on/off. */
    let { checked, onchange, label }: { checked: boolean; onchange: (v: boolean) => void; label: string } = $props();
</script>

<label class="toggle" title={label}>
    <input type="checkbox" class="sr-only" {checked} onchange={() => onchange(!checked)} aria-label={label} />
    <span class="track" class:on={checked}></span>
    <span class="thumb" class:on={checked}></span>
</label>

<style lang="postcss" src="./Toggle.css"></style>
