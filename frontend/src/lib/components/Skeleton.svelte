<script lang="ts">
  let { class: className = "", width = "100%", height = "20px", rounded = "md" }: {
    class?: string
    width?: string
    height?: string
    rounded?: "sm" | "md" | "lg" | "xl" | "full"
  } = $props()
</script>

<div
  class="animate-pulse bg-warm-border/60 {className}"
  style="width: {width}; height: {height}"
  class:rounded-sm={rounded === "sm"}
  class:rounded-md={rounded === "md"}
  class:rounded-lg={rounded === "lg"}
  class:rounded-xl={rounded === "xl"}
  class:rounded-full={rounded === "full"}
></div>
