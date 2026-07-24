import { LegalList, LegalPage, LegalSection } from './legal-page';

/**
 * Terms of service.
 *
 * Kept deliberately short and readable. Like the privacy policy, every clause
 * reflects behaviour that actually exists in the product: the swipe limits, the
 * premium tier, reporting and suspension, and the fact that exchanges happen
 * between members rather than being provided by us.
 *
 * Not legal advice. Have it reviewed before taking real users.
 */
const TermsPage = () => (
  <LegalPage
    title="Terms of service"
    updated="2026-07-22"
    intro="These terms cover what you can expect from Skillder and what we expect from you. Using the app means you agree to them."
  >
    <LegalSection heading="What Skillder is">
      <p className="m-0">
        Skillder introduces people who want to trade skills. You teach something you know, and you
        learn something you want, from another member. We provide the introduction, the messaging,
        and the scheduling. We do not provide the teaching itself, we do not employ or vet the
        members, and we are not a party to what you agree between yourselves.
      </p>
    </LegalSection>

    <LegalSection heading="Your account">
      <LegalList
        items={[
          'You must be at least sixteen to use Skillder.',
          'Give accurate details, including the skills you claim to teach.',
          'One account per person. Keep your password to yourself.',
          'You are responsible for what happens under your account.',
        ]}
      />
    </LegalSection>

    <LegalSection heading="How you behave">
      <p className="m-0">You agree not to:</p>
      <LegalList
        items={[
          'Harass, threaten, or abuse anyone.',
          'Impersonate someone else, or claim credentials you do not hold.',
          'Use Skillder to advertise, recruit, or run a business unrelated to trading skills.',
          'Move payments off the platform to avoid our safety protections, or ask others to.',
          'Upload anything unlawful, or anything you do not have the right to share.',
          'Scrape the service, or try to break its security.',
        ]}
      />
      <p className="m-0">
        Members can report profiles, listings, and messages. We may suspend or remove an account
        that breaks these rules, and for serious cases we will do so without warning.
      </p>
    </LegalSection>

    <LegalSection heading="Meeting people safely">
      <p className="m-0">
        Skillder does not run background checks. Anyone you meet is a stranger from the internet.
        For in person sessions, choose a public place, tell someone where you are going, and stop if
        something feels wrong. Use your judgement.
      </p>
    </LegalSection>

    <LegalSection heading="Free and premium">
      <p className="m-0">
        The free plan includes a daily swipe limit and one Super Like every forty eight hours.
        Premium removes the swipe limit, shows you who already liked you, unlocks the advanced
        Discover filters, gives five Super Likes every forty eight hours, and boosts your
        visibility. Premium renews until you cancel, and cancelling stops the next renewal rather
        than refunding the current period.
      </p>
    </LegalSection>

    <LegalSection heading="Your content">
      <p className="m-0">
        What you upload stays yours. You give us permission to show it inside Skillder so the
        product can work, for example displaying your photo on your card and your certificates on
        your profile. That permission ends when you delete the content or your account.
      </p>
    </LegalSection>

    <LegalSection heading="Reputation and certificates">
      <p className="m-0">
        Ratings, badges, and completion certificates are generated from real activity on the
        platform. They record that an exchange happened between two members. They are not academic
        qualifications and they are not accredited by anyone.
      </p>
    </LegalSection>

    <LegalSection heading="Availability">
      <p className="m-0">
        Skillder is a student project offered as it is. We do not promise it will be available
        without interruption, and we may change or discontinue features. To the extent the law
        allows, we are not liable for loss arising from your use of the service, or from anything
        that happens between you and another member.
      </p>
    </LegalSection>

    <LegalSection heading="Ending your account">
      <p className="m-0">
        You can stop using Skillder at any time and ask us to delete your account. We may close an
        account that repeatedly breaks these terms.
      </p>
    </LegalSection>
  </LegalPage>
);

export { TermsPage };
