import Link from 'next/link'

export const metadata = {
  title: 'Attribution & License',
  description: 'smartoai.apis was built on the public-apis repository (MIT license). Full attribution, credits and license text.',
}

const LICENSE_TEXT = `MIT License

Copyright (c) 2022 public-apis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`

export default function AttributionPage() {
  return (
    <div className="container">
      <div className="page-head">
        <h1>Attribution &amp; <span className="grad-text">License</span></h1>
        <p>Transparency matters. This page records exactly where smartoai.apis comes from and under which license it is released.</p>
      </div>
      <div className="prose">
        <div className="callout" data-reveal>
          <span className="icon">§</span>
          <p><b>This project was built on the foundation of the public-apis repository.</b> The foundation directory — every category, API entry, description, auth type, HTTPS/CORS flag and MCP server listing — is a port of that repository&apos;s README. Reviewed key-free and external-provider supplements add official documentation links, access notes and ownership labels; no external credentials are included.</p>
        </div>

        <h2>The foundation repository</h2>
        <p><b><a href="https://github.com/daks6036-cpu/public-apis" target="_blank" rel="noopener noreferrer">github.com/daks6036-cpu/public-apis</a></b></p>
        <ul>
          <li><b>Project:</b> public-apis — a community-curated list of APIs for building products and prototypes.</li>
          <li><b>Used here:</b> the complete dataset from <code>README.md</code>, parsed at build time by <code>scripts/build-data.mjs</code>.</li>
          <li><b>Key-free supplement:</b> source-controlled entries in <code>src/data/keyfree-supplement.json</code>, with official provider documentation links and explicit anonymous-access caveats.</li>
          <li><b>External-provider supplement:</b> source-controlled entries in <code>src/data/external-providers.json</code>, with official documentation and key-dashboard links. These listings are tagged “external provider”; smartoai.apis does not host or distribute their credentials.</li>
          <li><b>Upstream:</b> this repository is itself a fork of the <a href="https://github.com/public-apis/public-apis" target="_blank" rel="noopener noreferrer">public-apis/public-apis</a> project. Supplement candidates were checked against the pinned upstream <a href="https://github.com/public-apis/public-apis/blob/3a41692979ac7ae6ea283265f237d3e13df79bff/README.md" target="_blank" rel="noopener noreferrer">README snapshot</a>.</li>
          <li><b>License:</b> MIT — reproduced in full below.</li>
        </ul>

        <h2>MIT License</h2>
        <p>The foundation repository and the original smartoai.apis website code are distributed under the MIT License. You are free to use, copy, modify, merge, publish, distribute, sublicense and sell copies provided the copyright notice and permission notice are included. Third-party API data, documentation and provider terms remain with their respective owners.</p>
        <pre className="license-box">{LICENSE_TEXT}</pre>
        <p>The license text is also available at <a href="https://github.com/daks6036-cpu/public-apis/blob/master/LICENSE" target="_blank" rel="noopener noreferrer">LICENSE</a> in the foundation repository.</p>

        <h2>How smartoai.apis uses the foundation</h2>
        <ul>
          <li><b>Ported, not scraped:</b> data is parsed locally from the repository README and the checked-in supplement during the build; no third-party API is used to fetch it. Regenerate with <code>npm run data</code>.</li>
          <li><b>Original product:</b> the name, logo, design system, copy and per-user key system are original to smartoai.apis and are not claims of endorsement by the upstream project.</li>
          <li><b>Attribution stays visible:</b> every footer and the search results link back to the foundation repository, and this page is linked from the site.</li>
        </ul>

        <h2>Credits</h2>
        <ul>
          <li>Thanks to <b>all contributors</b> of the public-apis repository who have curated this list.</li>
          <li>smartoai.apis is an independent port. Questions? <Link href="/security">See the security page</Link> or open an issue in the foundation repository.</li>
        </ul>

        <div className="callout" data-reveal>
          <span className="icon">§</span>
          <p><b>Summary:</b> smartoai.apis = original website &amp; branding + <a href="https://github.com/daks6036-cpu/public-apis" target="_blank" rel="noopener noreferrer">daks6036-cpu/public-apis</a> foundation data (MIT) + linked provider data and documentation (provider terms).</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 26 }}>
          <a className="btn btn-primary" href="https://github.com/daks6036-cpu/public-apis" target="_blank" rel="noopener noreferrer">View foundation repo ↗</a>
          <Link href="/search" className="btn btn-ghost">Browse the directory</Link>
        </div>
      </div>
    </div>
  )
}
