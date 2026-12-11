/* Salons en ligne sans compte : remplace le backend de Claude par des serveurs MQTT publics et gratuits.
   Chaque joueur publie sa « présence » (message conservé par le serveur) sur passe-passe-jds/v1/<salle>/p/<id>.
   Quand un joueur quitte ou perd la connexion, sa présence est effacée. Même interface que window.claude.use("room"). */
const NetRoom = (() => {
  const BROKERS = window.JDS_BROKERS || ["wss://broker.hivemq.com:8884/mqtt", "wss://broker.emqx.io:8084/mqtt", "wss://test.mosquitto.org:8081/mqtt"];
  const PREFIX = "passe-passe-jds/v1/";
  const STALE = 3 * 60 * 1000, BEAT = 20 * 1000;
  let libP = null;
  const loadLib = () => libP || (libP = new Promise((res, rej) => {
    if (window.mqtt) return res(window.mqtt);
    const s = document.createElement("script"); s.src = "vendor/mqtt.min.js";
    s.onload = () => window.mqtt ? res(window.mqtt) : rej(new Error("mqtt"));
    s.onerror = () => { libP = null; rej(new Error("mqtt")); };
    document.head.appendChild(s);
  }));
  const uid = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(36).padStart(2, "0")).join("").slice(0, 12);
  const tryBroker = (mqtt, url, opts) => new Promise((res, rej) => {
    const c = mqtt.connect(url, { ...opts, connectTimeout: 7000, reconnectPeriod: 0 });
    const fail = () => { try { c.end(true); } catch (e) {} rej(new Error("broker")); };
    const t = setTimeout(fail, 8000);
    c.once("connect", () => { clearTimeout(t); res(c); });
    c.once("error", () => { clearTimeout(t); fail(); });
  });
  async function join(name) {
    if (!navigator.onLine) throw new Error("offline");
    const mqtt = await loadLib();
    const id = uid(), base = PREFIX + name, mine = base + "/p/" + id;
    const opts = { clientId: "pp_" + id, clean: true, keepalive: 20, will: { topic: mine, payload: "", retain: true, qos: 1 } };
    let client = null;
    for (const url of BROKERS) { try { client = await tryBroker(mqtt, url, opts); break; } catch (e) {} }
    if (!client) throw new Error("no broker");
    client.options.reconnectPeriod = 2000;
    let me = {}, peers = new Map(), subs = new Set(), left = false;
    const notify = () => subs.forEach(f => { try { f(); } catch (e) {} });
    const send = () => new Promise(r => { if (left) return r(); client.publish(mine, JSON.stringify({ p: me, t: Date.now() }), { retain: true, qos: 1 }, () => r()); });
    client.on("message", (topic, buf) => {
      const pid = topic.slice(topic.lastIndexOf("/") + 1); if (pid === id) return;
      const s = buf.toString();
      if (!s) peers.delete(pid);
      else { try { const m = JSON.parse(s); if (m && m.p && Date.now() - (m.t || 0) < STALE) peers.set(pid, { p: m.p, seen: Date.now() }); else peers.delete(pid); } catch (e) {} }
      notify();
    });
    client.on("connect", () => { client.subscribe(base + "/p/+", { qos: 1 }); send(); });
    await new Promise((res, rej) => client.subscribe(base + "/p/+", { qos: 1 }, e => e ? rej(e) : res()));
    const beat = setInterval(() => {
      send();
      const now = Date.now(); let ch = false;
      peers.forEach((v, k) => { if (now - v.seen > STALE) { peers.delete(k); ch = true; } });
      if (ch) notify();
    }, BEAT);
    return {
      presence(p) { me = { ...me, ...p }; return send(); },
      peers() { return [{ peer: id, presence: me, isMe: true, sameTab: true }, ...[...peers].map(([k, v]) => ({ peer: k, presence: v.p, isMe: false, sameTab: false }))]; },
      onPeers(f) { subs.add(f); return () => subs.delete(f); },
      leave() {
        if (left) return; clearInterval(beat); subs.clear();
        client.publish(mine, "", { retain: true, qos: 1 }, () => { left = true; client.end(); });
        setTimeout(() => { left = true; try { client.end(true); } catch (e) {} }, 3000);
      }
    };
  }
  return { join };
})();
