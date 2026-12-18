import React from "react";
import "./adv.css";

const COOKIE_ENTRIES = [
  {
    category: "Performance and functionality cookies",
    description:
      "These cookies are used to enhance the performance and functionality of our Website but are non-essential to their use. However, without these cookies, certain functionality (like videos) may become unavailable.",
    items: [
      {
        name: "cf.turnstile.u",
        provider: "challenges.cloudflare.com",
        service: "https://www.cloudflare.com/security-policy/",
        type: "html_local_storage",
        expiresIn: "Persistent",
      },
    ],
  },
  {
    category: "Unclassified cookies",
    description:
      "These are cookies that have not yet been categorized. We are in the process of classifying these cookies with the help of their providers.",
    items: [
      {
        name: "theme",
        provider: "www.cloudifytalk.com",
        service: "",
        type: "html_local_storage",
        expiresIn: "Persistent",
      },
    ],
  },
];

const BROWSER_LINKS = [
  {
    label: "Chrome",
    href: "https://support.google.com/chrome/answer/95647#zippy=%2Callow-or-block-cookies",
  },
  {
    label: "Internet Explorer",
    href: "https://support.microsoft.com/en-us/windows/delete-and-manage-cookies-168dab11-0753-043d-7c16-ede5947fc64d",
  },
  {
    label: "Firefox",
    href: "https://support.mozilla.org/en-US/kb/enhanced-tracking-protection-firefox-desktop?redirectslug=enable-and-disable-cookies-website-preferences&redirectlocale=en-US",
  },
  {
    label: "Safari",
    href: "https://support.apple.com/en-ie/guide/safari/sfri11471/mac",
  },
  {
    label: "Edge",
    href: "https://support.microsoft.com/en-us/windows/microsoft-edge-browsing-data-and-privacy-bb8174ba-9d73-dcf2-9b4a-c582b4e640dd",
  },
  {
    label: "Opera",
    href: "https://help.opera.com/en/latest/web-preferences/",
  },
];

const AD_OPT_OUT_LINKS = [
  {
    label: "Digital Advertising Alliance",
    href: "http://www.aboutads.info/choices/",
  },
  {
    label: "Digital Advertising Alliance of Canada",
    href: "https://youradchoices.ca/",
  },
  {
    label: "European Interactive Digital Advertising Alliance",
    href: "http://www.youronlinechoices.com/",
  },
];

export default function CookiePolicy() {
  return (
    <article className="cookie-policy">
      <header className="cookie-header">
        <h1>COOKIE POLICY</h1>
        <p className="cookie-subtitle">Last updated December 18, 2026</p>
      </header>

      <section className="cookie-section">
        <p>
          This Cookie Policy explains how <strong>NKINOX kft.</strong> (&ldquo;
          <strong>Company</strong>,&rdquo; &ldquo;<strong>we</strong>,&rdquo;
          &ldquo;<strong>us</strong>,&rdquo; and &ldquo;<strong>our</strong>
          &rdquo;) uses cookies and similar technologies to recognize you when you
          visit our website at{" "}
          <a
            href="https://www.cloudifytalk.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            https://www.cloudifytalk.com
          </a>{" "}
          (&ldquo;<strong>Website</strong>&rdquo;). It explains what these
          technologies are and why we use them, as well as your rights to
          control our use of them.
        </p>
        <p>
          In some cases we may use cookies to collect personal information, or
          that becomes personal information if we combine it with other
          information.
        </p>
        <p>
          To accept, reject, or select cookies based on their purposes, you can
          use the controls in the cookie management pop-up banner. In
          particular, to find out which cookies are set via this Website and to
          express your preferences regarding them, select the &ldquo;Preferences&rdquo;
          option, where you can also view the individual cookies set in each
          category.
        </p>
        <p>
          Your preferences will be recorded in a dedicated Cookie Preference
          Center, developed in accordance with the principles of the applicable
          personal data protection legislation and in line with guidelines
          designed to allow users to exercise their choices in a granular
          manner. The Cookie Preference Center allows you to give or withhold
          consent to various types of cookies, which are identified and
          classified based on the purposes for which the cookies are set and
          used, making it easier and quicker to recognize them.
        </p>
        <p>
          The cookies used on this Website fall into the categories described
          below.
        </p>
      </section>

      <section className="cookie-section">
        <h2>What are cookies?</h2>
        <p>
          Cookies are small data files that are placed on your computer or
          mobile device when you visit a website. Cookies are widely used by
          website owners in order to make their websites work, or to work more
          efficiently, as well as to provide reporting information.
        </p>
        <p>
          Cookies set by the website owner (in this case,{" "}
          <strong>NKINOX kft.</strong>) are called &ldquo;first-party
          cookies.&rdquo; Cookies set by parties other than the website owner are
          called &ldquo;third-party cookies.&rdquo; Third-party cookies enable
          third-party features or functionality to be provided on or through the
          website (e.g., advertising, interactive content, and analytics). The
          parties that set these third-party cookies can recognize your computer
          both when it visits the website in question and also when it visits
          certain other websites.
        </p>
      </section>

      <section className="cookie-section">
        <h2>Why do we use cookies?</h2>
        <p>
          We use first- and third-party cookies for several reasons. Some
          cookies are required for technical reasons in order for our Website to
          operate, and we refer to these as &ldquo;essential&rdquo; or
          &ldquo;strictly necessary&rdquo; cookies. Other cookies also enable us
          to track and target the interests of our users to enhance the
          experience on our Online Properties. Third parties serve cookies
          through our Website for advertising, analytics, and other purposes.
          This is described in more detail below.
        </p>
      </section>

      <section id="control" className="cookie-section">
        <h2>How can I control cookies?</h2>
        <p>
          You have the right to decide whether to accept or reject cookies. You
          can exercise your cookie rights by setting your preferences in the
          Cookie Preference Center. The Cookie Preference Center allows you to
          select which categories of cookies you accept or reject. Essential
          cookies cannot be rejected as they are strictly necessary to provide
          you with services.
        </p>
        <p>
          The Cookie Preference Center can be found in the notification banner
          and on our Website. If you choose to reject cookies, you may still use
          our Website though your access to some functionality and areas of our
          Website may be restricted. You may also set or amend your web browser
          controls to accept or refuse cookies.
        </p>
        <p>
          The specific types of first- and third-party cookies served through
          our Website and the purposes they perform are described in the table
          below (please note that the specific cookies served may vary depending
          on the specific Online Properties you visit):
        </p>

        {COOKIE_ENTRIES.map((group) => (
          <div key={group.category} className="cookie-category">
            <h3>{group.category}</h3>
            <p>{group.description}</p>
            <div className="cookie-entries">
              {group.items.map((item) => (
                <dl key={item.name} className="cookie-entry-card">
                  <div className="cookie-entry-row">
                    <dt>Name:</dt>
                    <dd>{item.name}</dd>
                  </div>
                  <div className="cookie-entry-row">
                    <dt>Provider:</dt>
                    <dd>{item.provider}</dd>
                  </div>
                  {item.service && (
                    <div className="cookie-entry-row">
                      <dt>Service:</dt>
                      <dd>
                        <a
                          href={item.service}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {item.service}
                        </a>
                      </dd>
                    </div>
                  )}
                  <div className="cookie-entry-row">
                    <dt>Type:</dt>
                    <dd>{item.type}</dd>
                  </div>
                  <div className="cookie-entry-row">
                    <dt>Expires in:</dt>
                    <dd>{item.expiresIn}</dd>
                  </div>
                </dl>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="cookie-section">
        <h2>Do my choices apply on all my devices?</h2>
        <p>
          No. We save your cookie choices in the browser you used to make them.
          They apply to that browser on that device only.
        </p>
        <p>
          We ask for your choices again when you visit from a different device
          or browser, when you use a private or incognito window since your
          browser deletes your choices when you close it, or when you clear your
          cookies or browser data.
        </p>
        <p>
          You can change your choices at any time in the Cookie Preference
          Center.
        </p>
      </section>

      <section className="cookie-section">
        <h2>How can I control cookies on my browser?</h2>
        <p>
          As the means by which you can refuse cookies through your web browser
          controls vary from browser to browser, you should visit your
          browser&apos;s help menu for more information. The following is
          information about how to manage cookies on the most popular browsers:
        </p>
        <ul>
          {BROWSER_LINKS.map((link) => (
            <li key={link.label}>
              <a href={link.href} target="_blank" rel="noopener noreferrer">
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <p>
          In addition, most advertising networks offer you a way to opt out of
          targeted advertising. If you would like to find out more information,
          please visit:
        </p>
        <ul>
          {AD_OPT_OUT_LINKS.map((link) => (
            <li key={link.label}>
              <a href={link.href} target="_blank" rel="noopener noreferrer">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="cookie-section">
        <h2>What about other tracking technologies, like web beacons?</h2>
        <p>
          Cookies are not the only way to recognize or track visitors to a
          website. We may use other, similar technologies from time to time,
          like web beacons (sometimes called &ldquo;tracking pixels&rdquo; or
          &ldquo;clear gifs&rdquo;). These are tiny graphics files that contain a
          unique identifier that enables us to recognize when someone has
          visited our Website or opened an email including them. This allows
          us, for example, to monitor the traffic patterns of users from one
          page within a website to another, to deliver or communicate with
          cookies, to understand whether you have come to the website from an
          online advertisement displayed on a third-party website, to improve
          site performance, and to measure the success of email marketing
          campaigns. In many instances, these technologies are reliant on
          cookies to function properly, and so declining cookies will impair
          their functioning.
        </p>
      </section>

      <section className="cookie-section">
        <h2>Do you serve targeted advertising?</h2>
        <p>
          Third parties may serve cookies on your computer or mobile device to
          serve advertising through our Website. These companies may use
          information about your visits to this and other websites in order to
          provide relevant advertisements about goods and services that you may
          be interested in. They may also employ technology that is used to
          measure the effectiveness of advertisements. They can accomplish this
          by using cookies or web beacons to collect information about your
          visits to this and other sites in order to provide relevant
          advertisements about goods and services of potential interest to you.
          The information collected through this process does not enable us or
          them to identify your name, contact details, or other details that
          directly identify you unless you choose to provide these.
        </p>
      </section>

      <section className="cookie-section">
        <h2>How often will you update this Cookie Policy?</h2>
        <p>
          We may update this Cookie Policy from time to time in order to
          reflect, for example, changes to the cookies we use or for other
          operational, legal, or regulatory reasons. Please therefore revisit
          this Cookie Policy regularly to stay informed about our use of cookies
          and related technologies.
        </p>
        <p>
          The date at the top of this Cookie Policy indicates when it was last
          updated.
        </p>
      </section>

      <section className="cookie-section">
        <h2>Where can I get further information?</h2>
        <p>
          If you have any questions about our use of cookies or other
          technologies, please email us at{" "}
          <a href="mailto:nkinoxkft@gmail.com">nkinoxkft@gmail.com</a> or by
          post to:
        </p>
        <address className="cookie-address">
          NKINOX kft.
          <br />
          Harsányi Kálmán u.
          <br />
          Budapest, Pest 1151
          <br />
          Hungary
        </address>
      </section>
    </article>
  );
}
