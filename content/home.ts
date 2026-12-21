import { programme } from './programme';

export const announcement = {
  message: "Free funnel rebuild and 60 days of management for selected case study partners.",
  action: "See the offer"
} as const;

export const hero = {
  audience: "For independent coaches",
  lines: ["Book more qualified", "discovery calls from the", "traffic you already get."],
  description: "Compel builds and manages your entire coaching funnel, from the first page a prospect sees to the follow-up after you speak.",
  support: "You decide who’s a good fit for your coaching. We screen enquiries before they reach your calendar and keep improving the funnel based on who actually shows up.",
  action: "See how we turn visits into calls"
} as const;

export const problem = {
  heading: "Where coaches lose potential clients",
  intro: "Getting more people to your coaching page takes time. Before you put more hours into marketing, it’s worth knowing where you’re losing the people who already find you.",
  items: [
    {
      title: "They’re unsure your coaching is right for them",
      body: [
        "Your credentials tell people what you’ve done. They can still leave your page wondering whether you’ve helped someone in their position and what coaching could change for them."
      ]
    },
    {
      title: "The application gets in the way",
      body: [
        "A long application is easy to put off when people can’t see your availability or tell what the call will cover."
      ]
    },
    {
      title: "Enquiries go cold",
      body: [
        "A booking link won’t answer the question holding someone back. And when you’re busy coaching, it’s easy to lose track of who needs a reply."
      ]
    },
    {
      title: "A full calendar can be misleading",
      body: [
        "Some people miss the call. Others show up looking for something you don’t offer. Both count as bookings, and you’ve set aside the time either way."
      ]
    },
    {
      title: "Good conversations end without a next step",
      body: [
        "Some prospects need time to decide or get their employer’s approval. Without a specific date to follow up, weeks can pass before you speak again."
      ]
    }
  ]
} as const;

export const system = {
  heading: "The Compel Managed Conversion System",
  intro: "**We build your funnel and manage it for you after launch.** You take the calls and tell us who was a good fit. We use that feedback to refine each step so more of the right people book a discovery call and show up for it.",
  items: [
    {
      title: "A landing page that gives people a reason to book",
      body: [
        "We start with the questions you answer on almost every discovery call. Some of those answers belong on the page, where they can help people decide to book.",
        "We write the copy, then design and build the page around your offer. We show relevant examples of your work and spell out what prospects can expect from that first conversation."
      ]
    },
    {
      title: "A booking process that protects your time",
      body: [
        "We turn your criteria into a short application. Qualified prospects can pick a time on your calendar straight away. You get their answers before the call, so you can start with what brought them to you."
      ]
    },
    {
      title: "Follow-up for people who aren’t ready to book",
      body: [
        "We write and automate emails in your voice for people who’ve asked to hear more. We address common concerns, like what’s expected of them between sessions and how much time they’ll need to commit. The moment they book, the invitations stop."
      ]
    },
    {
      title: "Support before and after the call",
      body: [
        "We confirm the appointment and explain how to prepare. Each reminder gives people a way to reschedule. If they miss the call, we follow up.",
        "After you speak, we pick up where you left off. If they’re discussing the budget with their employer on Thursday, we can schedule a check-in for Friday."
      ]
    },
    {
      title: "One place to see where every enquiry stands",
      body: [
        "We set up and manage your CRM. You can see at a glance who needs a reply. Open any enquiry to see the application and the next step you agreed on. When you tell us someone has signed up or decided against coaching, the sales emails stop."
      ]
    },
    {
      title: "Ongoing improvements based on who books and attends",
      body: [
        "We track which sources lead to calls with the people you want to meet. If qualified applicants leave without booking, we check the booking process and the times they’re offered. If attendance slips, we review what people expected from the call and how long they had to wait.",
        "**We make the changes ourselves.** When there’s enough traffic, we test two versions side by side to see which brings you more qualified calls."
      ]
    }
  ]
} as const;

export const study = {
  label: "Compel Case Study Programme",
  lead: "Everything you’ve just seen,",
  highlight: "completely free.",
  intro: "We’re looking for a small number of independent coaches who already have people visiting their website and want more of them to become clients.",
  scope: "We’ll rebuild your entire conversion system and manage it for **60 days after launch**, making improvements along the way based on how your prospects respond.",
  promise: "We’ll cover the work. You’ll keep everything we build.",
  terms: [
    "In return, we’re asking for permission to document the process and share the results as a case study for Compel.",
    "We want other coaches to see exactly what we changed and what difference it made. We’ll agree with you in advance on what we can publish.",
    programme.fee
  ],
  action: "Apply for the case study",
  note: "We’ll review your application and reply by email. You don’t need to book a sales call to apply."
} as const;

export const processSteps = {
  heading: "How we’ll work together",
  intro: "We’ll need your judgement on who makes a good client and whether the copy sounds like you. The writing and the technical work are ours to handle.",
  items: [
    {
      title: "1. Send us your coaching page",
      body: [
        "Send us your email address and the link to your offer. We’ll go through the booking process from a potential client’s point of view, then email you about whether the study is a fit.",
        "If we think there’s a more pressing issue than your funnel, we’ll tell you why."
      ]
    },
    {
      title: "2. Agree on what we’re trying to improve",
      body: [
        "If we decide to work together, we’ll ask about the clients you most want to attract and what usually comes up on your discovery calls. You can answer in writing, in your own time.",
        "We’ll agree on what counts as a qualified call. Then we’ll use your existing records to establish how many of those calls you’re getting now. If the records are incomplete, we’ll work out what to start tracking before the rebuild."
      ]
    },
    {
      title: "3. Review the funnel before it goes live",
      body: [
        "We’ll send you the page and the emails so you can check that they sound like you. You’ll also see what we ask applicants and who gets invited to book.",
        "Once you’re happy with it, we’ll connect the tools and test the whole process. That includes checking what happens when someone reschedules or books while they’re still receiving follow-up emails."
      ]
    },
    {
      title: "4. Take your calls and let us know how they went",
      body: [
        "After each appointment, tell us whether the person attended and if they were a good fit. If you agreed to follow up, let us know when.",
        "For 60 days after launch, we’ll monitor the funnel and make improvements. At the end, we’ll compare the results with where you started and walk you through how to keep everything running."
      ]
    }
  ]
} as const;

export const faq = {
  heading: "Questions about working with Compel",
  items: [
    {
      title: "Who’s a good fit for the case study?",
      body: [
        "You’re an independent coach who signs clients through discovery calls. People are already visiting your offer page and you have room to take on more clients.",
        "It’s also worth applying if your calendar is busy but too many calls are with people outside your area of expertise."
      ]
    },
    {
      title: "What if I don’t know how much traffic I get?",
      body: [
        "Apply with what you know. If you can tell us roughly how many enquiries or discovery calls you’ve had lately, that’s useful. We can look at what’s being tracked and work out what we’d need to measure before making changes."
      ]
    },
    {
      title: "What do I pay if bookings increase?",
      body: [programme.summary, programme.fee]
    },
    {
      title: "Will you run ads or find new leads for me?",
      body: [
        "No. The study covers what happens once someone reaches your offer. If very few people see it today, we’ll have a hard time telling whether the changes we make are working."
      ]
    },
    {
      title: "I already have a website and a booking system. Do I need to replace them?",
      body: [
        "We’ll look at what you have first. A dedicated landing page can sit alongside your existing website. If your calendar already works well, we can build around it and concentrate on the parts that need attention."
      ]
    },
    {
      title: "Will I have to buy software?",
      body: [
        "We’ll plan the work around your existing tools and what we can do on free plans. If something you want would involve a new subscription, we’ll explain the cost and what we can do without it before you decide."
      ]
    },
    {
      title: "Will the emails sound like me?",
      body: [
        "We’ll ask for examples of how you normally write to potential clients. You’ll see the emails before they go live, including the reminders and the messages people receive if they miss a call. You can change anything that doesn’t sound like something you’d say."
      ]
    },
    {
      title: "What would you share in the case study?",
      body: [
        "We’d like to show how your funnel worked before and after the rebuild, with figures for bookings and attendance. We can do that without identifying any of your prospects or publishing details from private calls.",
        "We’ll agree on the scope with you before the work begins. You don’t have to write a testimonial."
      ]
    },
    {
      title: "What happens after the 60 days?",
      body: [
        "We’ll go through the results together and show you how to manage what we’ve built. The page and the follow-up emails are yours to keep. If you’d like us to stay involved, that’s a separate decision."
      ]
    }
  ]
} as const;

export const application = {
  heading: "Apply for the Compel case study",
  intro: "Send us the page where you invite people to work with you. If your practice is selected, we’ll build and manage the funnel at no charge in exchange for documenting the work and the results.",
  fields: [
    {
      key: "email",
      label: "Email address",
      hint: "",
      max: 254
    },
    {
      key: "url",
      label: "Link to your coaching offer",
      hint: "Use the page you’d like more people to book from.",
      max: 2000
    },
  ],
  action: "Send my application",
  note: "We’ll get back to you by email. Sending this form doesn’t give us permission to publish anything about your practice.",
  confirmation: "Thanks, we’ve got your application.",
  next: "We’ll review your coaching offer and the steps it takes to book with you. Look out for an email from Compel about whether the case study is a fit and what happens next."
} as const;
