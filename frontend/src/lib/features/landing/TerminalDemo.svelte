<script lang="ts">
    /** Faux terminal illustrant un envoi puis l'accuse de lecture. */
    const body = `{ "to": "22890123456",
         "text": "Votre commande est prête 🎉",
         "buttons": [{ "id": "ok", "text": "Merci !" }] }`;
</script>

<div class="card window">
    <div class="dots"><span></span><span></span><span></span></div>
    <pre class="screen"><span class="dim">$ curl -X POST /api/v1/messages \</span>
<span class="dim">    -H "X-API-Key: sk_live_..." \</span>
<span class="dim">    -d '</span>{body}<span class="dim">'</span>

<span class="ok">202</span> {`{ "success": true, "data": { "status": "queued" } }`}
<span class="dim">… webhook</span> <span class="event">message.status</span> <span class="dim">read ✓✓</span></pre>
</div>

<style lang="postcss" src="./TerminalDemo.css"></style>
