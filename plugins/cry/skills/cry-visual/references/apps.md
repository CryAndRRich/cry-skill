# Apps, dashboards and demos

## Dashboards for business readers

- Never a page of raw tables. Start with an overview page: what the app does, 3 to 4 headline KPI tiles, the steps from data to decision.
- Turn each table into a chart with tooltips and a one-line "how to read" caption. Add one chart that explains the key number (for example a waterfall from expected demand to order quantity).
- One file per page; the entry file only holds navigation.

## Streamlit

- Light and dark: use the built-in theme menu (Settings), not a custom theme. Pick the chart palette from `st.context.theme.type` so charts stay readable in both, and say in the sidebar where the switch is.
- Test every page with `AppTest` before handing over, and again after changing a widget. In Streamlit 1.50 `st.segmented_control` breaks AppTest after a rerun: use `st.radio(horizontal=True)`, and recheck on newer versions.

## Small free instances (for example 512 MB RAM)

- Never load whole tables at startup or on the first request. Load only the model and small lookup tables; each request reads only its own rows (parquet filters on a file sorted by the key, written with small row groups).
- Before the user pushes, measure peak RSS on a server or Kaggle (never on the local Mac), and prove the outputs are identical to the old version on every key.

## Public demo through a free tunnel (for example a Cloudflare quick tunnel)

- Ask before opening one: it makes the app reachable by anyone with the link. No secrets or personal data in the app.
- The URL is random and changes when the tunnel restarts. To apply a code change, restart only the app on the same port and keep the tunnel running. A fixed, readable URL needs an account and an own domain.
