// src/app/info/page.tsx

export default function InfoPage() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-10 text-white">
      <h1 className="text-3xl font-extrabold mb-6">Info & Policies</h1>
      <p className="text-sm text-gray-300 mb-10">
        Last updated: {new Date().toLocaleDateString()}
      </p>

      {/* SHIPPING & RETURNS */}
      <section className="mb-10">
        <h2 className="text-xl font-bold mb-3">Shipping & Returns</h2>
        <ul className="list-disc pl-6 space-y-2 text-gray-200">
          <li>All sales are <span className="font-semibold">final</span>. No returns, refunds, or exchanges.</li>
          <li>
            Damages, defects, or order concerns must be reported within
            <span className="font-semibold"> 30 days</span> of receipt. Open Mnds may decline refunds or replacements for items
            damaged by misuse, normal wear and tear, or issues reported after the 30‑day window.
          </li>
          <li>
            Open Mnds is <span className="font-semibold">not responsible</span> for packages marked delivered by the carrier that are
            lost or stolen thereafter.
          </li>
          <li>
            International orders may incur customs fees, duties, or taxes at the
            <span className="font-semibold"> recipient’s expense</span>.
          </li>
          <li>Customers agree to pay in full for all items prior to shipment.</li>
        </ul>
      </section>

      {/* PRIVACY POLICY */}
      <section className="mb-10">
        <h2 className="text-xl font-bold mb-3">Privacy Policy</h2>
        <p className="text-gray-200 mb-3">
          We do <span className="font-semibold">not sell or share</span> your personal information with third parties.
        </p>
        <p className="text-gray-200 mb-3">
          When you purchase from our online store, we collect your name, billing and shipping addresses, phone number, email address,
          and payment information. We use this data only to process, ship, and communicate about your order.
        </p>
        <p className="text-gray-200">
          You may opt in to email/SMS updates for launches and brand news. You can unsubscribe at any time.
        </p>
      </section>

      {/* TERMS OF USE */}
      <section className="mb-10">
        <h2 className="text-xl font-bold mb-3">Terms of Use</h2>

        <h3 className="font-semibold mb-2">1) Acceptance of Terms</h3>
        <p className="text-gray-200 mb-4">
          By using this website, you agree to these Terms of Use and all applicable laws and regulations. If you do not agree, do not
          use or access this site.
        </p>

        <h3 className="font-semibold mb-2">2) Use License</h3>
        <ul className="list-disc pl-6 space-y-2 text-gray-200 mb-4">
          <li>
            You may temporarily download one copy of site materials for personal, non‑commercial, transitory viewing only. This is a
            license, not a transfer of title.
          </li>
          <li className="space-y-1">
            Under this license, you may not:
            <ul className="list-disc pl-6">
              <li>Modify or copy materials.</li>
              <li>Use materials for any commercial purpose or public display.</li>
              <li>Reverse‑engineer any software on the site.</li>
              <li>Remove copyright or proprietary notices.</li>
              <li>Transfer materials to another person or “mirror” them on any other server.</li>
            </ul>
          </li>
          <li>This license terminates automatically if you violate these terms.</li>
        </ul>

        <h3 className="font-semibold mb-2">3) Disclaimer</h3>
        <p className="text-gray-200 mb-4">
          Materials are provided “as is.” Open Mnds makes no warranties—express or implied—including merchantability, fitness for a
          particular purpose, or non‑infringement.
        </p>

        <h3 className="font-semibold mb-2">4) Limitations</h3>
        <p className="text-gray-200 mb-4">
          In no event shall Open Mnds be liable for any damages (including, without limitation, loss of data or profits, or business
          interruption) arising out of the use or inability to use the materials on this site, even if we were advised of the
          possibility of such damage. Some state laws—including Georgia and Connecticut—do not allow limitations on certain implied
          warranties or liability for incidental or consequential damages; these limitations may not apply to you to the extent
          prohibited by those laws.
        </p>

        <h3 className="font-semibold mb-2">5) Revisions & Accuracy</h3>
        <p className="text-gray-200 mb-4">
          Materials may include technical, typographical, or photographic errors. We may change materials at any time without notice
          and do not commit to update them.
        </p>

        <h3 className="font-semibold mb-2">6) Links</h3>
        <p className="text-gray-200 mb-4">
          We have not reviewed all sites linked to/from our store and are not responsible for their content. Use of any linked site is
          at the user’s own risk.
        </p>

        <h3 className="font-semibold mb-2">7) Changes to Terms</h3>
        <p className="text-gray-200 mb-4">
          We may revise these Terms of Use at any time without notice. By using this site, you agree to be bound by the then‑current
          version of these terms.
        </p>

        <h3 className="font-semibold mb-2">8) Governing Law (GA & CT)</h3>
        <p className="text-gray-200">
          These terms are governed by the laws of the State of <span className="font-semibold">Georgia</span> and the laws of the
          State of <span className="font-semibold">Connecticut</span>, without regard to conflict‑of‑law rules. Any disputes must be
          brought in the appropriate state or federal court located in Georgia or Connecticut.
        </p>
      </section>

      {/* LEGAL DISCLAIMER */}
      <section className="mb-4">
        <p className="text-xs text-gray-400">
          This page provides general information and does not constitute legal advice. Policies may change without notice.
        </p>
      </section>
    </main>
  );
}
