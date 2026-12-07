import type { TerminalApp } from "../game/terminalApps";

/**
 * Versión HTML de la ventana que muestra la terminal 3D. Presenta la misma
 * información para quien lee en modo texto o no tiene WebGL.
 */
export default function TerminalAppView({
  app,
  title,
}: {
  app: TerminalApp;
  title: string;
}) {
  return (
    <figure class={`term-app is-${app.kind}`}>
      <figcaption class="term-app-titlebar">
        <span class="term-app-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        {title}
      </figcaption>
      {app.kind === "chat" && (
        <div class="term-chat">
          <nav class="term-chat-side" aria-label="Canales">
            <strong>{app.workspace}</strong>
            <ul>
              {app.channels.map((c) => (
                <li key={c} class={c === app.channel ? "is-active" : ""}>
                  # {c}
                </li>
              ))}
            </ul>
          </nav>
          <div class="term-chat-main">
            <header>
              <strong># {app.channel}</strong>
              <span>{app.members} miembros</span>
            </header>
            <p class="term-chat-banner">📌 {app.banner}</p>
            <ol class="term-chat-log">
              {app.messages.map((m) => (
                <li key={`${m.time}-${m.author}`}>
                  {m.day && <p class="term-chat-day">{m.day}</p>}
                  <article class={m.highlight ? "is-highlight" : ""}>
                    <span
                      class="term-chat-avatar"
                      style={{ background: m.color }}
                      aria-hidden="true"
                    >
                      {m.author.split("·")[0].trim().slice(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <p class="term-chat-meta">
                        <strong>{m.author}</strong> <time>{m.time}</time>
                      </p>
                      <p>{m.text}</p>
                      {m.reactions && (
                        <ul class="term-chat-reactions" aria-label="Reacciones">
                          {m.reactions.map((r) => (
                            <li key={r.emoji}>
                              {r.emoji} {r.count}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </article>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
      {app.kind === "pos" && (
        <div class="term-pos">
          <header>
            <div>
              <strong>{app.store}</strong>
              <span>{app.register}</span>
            </div>
            <code>{app.folio}</code>
          </header>
          <table>
            <thead>
              <tr>
                <th>Hora</th>
                <th>Movimiento</th>
                <th>Tarjeta</th>
                <th>Importe</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {app.rows.map((r, i) => (
                <tr key={i} class={r.flag ? "is-flag" : ""}>
                  <td>{r.time}</td>
                  <td>{r.concept}</td>
                  <td>{r.card}</td>
                  <td>{r.amount}</td>
                  <td>{r.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <dl class="term-pos-summary">
            {app.summary.map((s) => (
              <div key={s.label} class={s.flag ? "is-flag" : ""}>
                <dt>{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
          </dl>
          <aside class="term-pos-toast">
            <span>{app.notification.app} · ahora</span>
            <strong>{app.notification.title}</strong>
            <p>{app.notification.body}</p>
          </aside>
        </div>
      )}
      {app.kind === "log" && (
        <div class="term-log">
          <div class="term-log-panes">
            {app.panes.map((pane) => (
              <section key={pane.file}>
                <h3>{pane.title}</h3>
                <code>{pane.file}</code>
                <ol>
                  {pane.lines.map((l) => (
                    <li
                      key={l.time}
                      class={`is-${l.level} ${l.highlight ? "is-highlight" : ""}`}
                    >
                      <time>{l.time}</time> <b>{l.level.toUpperCase()}</b>
                      <span>{l.text}</span>
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
          <p class="term-log-link">{app.link}</p>
          <p class="term-log-status">⚠ {app.status}</p>
        </div>
      )}
      {app.kind === "dashboard" && (
        <div class="term-dash">
          <h3>{app.title}</h3>
          <div class="term-dash-grid">
            <div class="term-dash-kpi">
              <span>{app.kpi.label}</span>
              <strong>{app.kpi.value}</strong>
              <small>{app.kpi.caption}</small>
            </div>
            <ul class="term-dash-rows">
              {app.rows.map((r) => {
                const rate = Math.round((r.rejected / r.total) * 100);
                return (
                  <li key={r.label} class={rate >= 20 ? "is-bad" : ""}>
                    <span>{r.label}</span>
                    <meter min={0} max={100} value={rate} />
                    <b>
                      {r.rejected} de {r.total} · {rate} %
                    </b>
                  </li>
                );
              })}
            </ul>
          </div>
          <p class="term-dash-note">{app.note}</p>
        </div>
      )}
    </figure>
  );
}
