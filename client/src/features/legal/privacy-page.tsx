import { LegalList, LegalPage, LegalSection } from './legal-page';

/**
 * Privacy policy.
 *
 * Written to match what the code ACTUALLY does. Every claim below maps to real
 * behaviour: the fields on the user model, the uploads that go to Cloudinary or
 * disk, the tokens in refresh-token.model.ts, and the account deletion path.
 * If the data model changes, this page has to change with it.
 *
 * Not legal advice. Have it reviewed before taking real users.
 */
const PrivacyPage = () => (
  <LegalPage
    title="Privacy policy"
    updated="2026-07-22"
    intro="Skillder is a peer to peer skill exchange. This page explains what we collect, why we need it, and what control you have over it."
  >
    <LegalSection heading="Who we are">
      <p className="m-0">
        Skillder is a student project built at Ravensbourne University London. It is operated by its
        author rather than a registered company. If you have a question about your data, email{' '}
        <a href="mailto:privacy@skillder.app" className="text-primary-600">
          privacy@skillder.app
        </a>
        .
      </p>
    </LegalSection>

    <LegalSection heading="What we collect">
      <p className="m-0">Only what the product needs to work:</p>
      <LegalList
        items={[
          'Account details: your name, email address, and a hashed password. We never store the password itself.',
          'Profile details: your city, short bio, profile photo, the skills you teach, the skills you want to learn, your preferred format, and your availability.',
          'Activity: who you swipe on, your matches, the messages you send, sessions you schedule, and reviews or endorsements you leave.',
          'Uploads: profile photos and any certificates you choose to add.',
          'Technical data: a session token so you stay signed in, and server logs that record requests for debugging and abuse prevention.',
        ]}
      />
      <p className="m-0">
        We do not use advertising trackers, and we do not sell your data to anyone.
      </p>
    </LegalSection>

    <LegalSection heading="Why we need it">
      <LegalList
        items={[
          'To run your account and keep you signed in.',
          'To show you relevant people, which is the whole point of the swipe deck: your skills and city are compared with other members to work out a compatibility score.',
          'To deliver messages, session invitations, and reminders.',
          'To show reputation honestly, so ratings and badges reflect real completed exchanges.',
          'To keep the platform safe, by acting on reports and suspending accounts that break the rules.',
        ]}
      />
    </LegalSection>

    <LegalSection heading="What other people can see">
      <p className="m-0">
        Your name, city, photo, bio, skills, rating, and badges appear on your card in Discover and
        to anyone you match with. Your email address is never shown to other members. Messages are
        visible only to you and the person you are matched with, though an administrator can review
        a conversation if it is reported.
      </p>
    </LegalSection>

    <LegalSection heading="Where your data is stored">
      <p className="m-0">
        Account and activity data is stored in a managed MongoDB database. Uploads are stored with
        Cloudinary. Transactional email, such as verification and password reset, is delivered
        through an email provider. Each of these providers processes data on our behalf and only to
        provide their service.
      </p>
    </LegalSection>

    <LegalSection heading="How long we keep it">
      <p className="m-0">
        Your profile and activity stay until you delete your account. Sign in tokens expire on their
        own: access tokens after fifteen minutes, refresh tokens after seven days. Email
        verification and password reset links are single use and expire within twenty four hours and
        one hour respectively.
      </p>
    </LegalSection>

    <LegalSection heading="Your rights">
      <p className="m-0">
        If you are in the UK or the EU, the UK GDPR and GDPR give you the right to access your data,
        correct it, delete it, or object to how it is used. You can edit most of your profile
        yourself from your account settings. For anything else, email us and we will respond within
        thirty days.
      </p>
    </LegalSection>

    <LegalSection heading="Children">
      <p className="m-0">
        Skillder is not intended for anyone under sixteen. If we learn that an account belongs to a
        child, we will delete it.
      </p>
    </LegalSection>

    <LegalSection heading="Changes">
      <p className="m-0">
        If this policy changes in a way that materially affects you, we will say so in the app
        rather than quietly editing this page.
      </p>
    </LegalSection>
  </LegalPage>
);

export { PrivacyPage };
