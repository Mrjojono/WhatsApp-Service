<script lang="ts">
    /** Aide : verifier la signature v1 (HMAC SHA-256 de « timestamp.corps ») cote recepteur. */
    import { CodeBlock } from "$lib/components/ui";

    const snippet = `const ts = req.headers["x-webhook-timestamp"]
if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) return res.sendStatus(400) // anti-rejeu
const expected = "v1=" + crypto.createHmac("sha256", SECRET).update(\`\${ts}.\${rawBody}\`).digest("hex")
const received = String(req.headers["x-webhook-signature"])
if (expected.length !== received.length || !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(received)))
  return res.sendStatus(401)`;
</script>

<div class="card help">
    <p class="section-title">Vérifier la signature</p>
    <p class="muted text">
        Chaque requête contient <code class="kbd">X-Webhook-Timestamp</code> et <code class="kbd">X-Webhook-Signature: v1=…</code>
        (HMAC-SHA256 de <code class="kbd">timestamp.corps</code> avec le secret). <code class="kbd">X-Webhook-Id</code> identifie
        l'événement : il reste identique entre les tentatives, utilisez-le pour ignorer les doublons. Les échecs sont réessayés avec
        un délai croissant.
    </p>
    <CodeBlock code={snippet} />
</div>

<style lang="postcss" src="./SignatureHelp.css"></style>
