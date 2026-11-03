# Glossary

> **For:** Teachers · Pupil groups · Admins & editors · Operators · Developers
>
> **Translated from:** [de/glossar.md](../de/glossar.md), as of 2026-10-29

This page explains words that come up often in the docs. Each entry has one sentence in plain
language.

## Account type

The base type of an account in the code (`accountType`): a [group account](#group-account)
(`pupils_group`), an admin account (`admin`) or a normal teacher account.

## API token

A key the [web app](#web-app)'s server uses to call the [CMS](#cms) when nobody is logged in, e.g.
for public content such as the privacy policy, during login, during registration or for the school
list. In the code: `STRAPI_API_TOKEN`.

## ARIA

Extra HTML attributes that tell a screen reader what an element is and what state it's in. The
abbreviation stands for "Accessible Rich Internet Applications".

## Board

A building block where pupils and teachers write, e.g. posts, post-its or answers to questions.

## Board entry

Something a person writes on a board: a post, a post-it, an answer to a question or a meeting.

## Building block

One piece of content inside a tab, e.g. a text, a video or a board for posts or post-its. In the
UI, a building block is sometimes called a "section". In the code: `BuildingBlock`.

## CMS

The content management system that holds all content of the [SMASCH platform](#smasch-platform):
schools, accounts, protopractices and [templates](#template). The platform uses Strapi 5 for it; the
[web app](#web-app) fetches the content over a REST interface. See also
[Strapi admin panel](#strapi-admin-panel).

## Container

An area in a [board](#board). A board has 1 container that both schools share, or 2 containers, one
per school. In the code: `postContainer`, `postItContainer`, `meetingContainer`,
`questionsContainer`.

## DeepL

A translation service on the internet. The [SMASCH platform](#smasch-platform) sends it texts
written by users when someone clicks **Translate**. Whoever runs the platform needs their own key
from DeepL for this.

## Dictionary

A file with all texts of the interface in one language, e.g. buttons and error messages. There is
one per language. In the code: `code/web/src/dictionaries/de.ts`, `en.ts`, `pl.ts`.

## Group account

One login that a whole class or group of pupils shares in a protopractice. In the UI: **Group
account**. In the code: an account with the type `pupils_group`.

## JWT

A "JSON Web Token": a signed pass that a logged-in person uses to identify themselves to the
[CMS](#cms). It sits encrypted in the session cookie. Only the server can read it.

## Meeting

A scheduled appointment in a [protopractice](#protopractice) that someone announces with date,
time and place. Technically it is a kind of [board entry](#board-entry); in the code: `meeting`.

## Permission

A role's right in the [CMS](#cms) to call an action at all — one checkbox per action in Strapi's
Users & Permissions plugin. Whether the person may run the action on **this** record is checked by
the [policy](#policy), not by the permission.

## Policy

A rule in the [CMS](#cms) that checks whether **this** person may run an action on **this** record.
It takes effect after the [permission](#permission) has allowed the action in principle.

## Protopractice

A project that two partner schools work on together on the SMASCH platform. In the German UI also:
Protopraxis. In the code: `protopractic`.

## Protopractice owner

A teacher who can change, finish and delete a protopractice. In the UI: "administrator rights". In
the code: `owners`.

## School

A school that takes part on the platform: it has teachers, and two schools together form a
[protopractice](#protopractice). Its partner school is the [tandem school](#tandem-school); in the
code: `school`.

## School edit rights

A teacher's right to edit their own school's page: `editor` or `admin`. In the code:
`schoolEditRights`.

## Screen reader

A program that reads out what's on the screen — an aid for people who can't see well or at all.

## Session

A person's login in the [web app](#web-app). The SMASCH platform stores it in an encrypted cookie
and extends it on every request.

## SMASCH

The research and development project "Smarte Schulen" (smart schools) and its idea: schools shape
their organisation and teaching together in a culture of digitality. The
[SMASCH platform](#smasch-platform) came out of the project. When we mean the software, we always
write "SMASCH platform".

## SMASCH platform

The software this documentation is about: the [web app](#web-app) and the [CMS](#cms). Tandem
schools use it to work on protopractices together. After the first mention, "the platform" is
enough. German: SMASCH-Plattform. See also [SMASCH](#smasch).

## Strapi admin panel

The second login of the SMASCH platform, where admins and editors manage templates, schools and
other content. The Strapi admin panel belongs to the program Strapi, which stores all content of the
platform.

Also: admin area, admin panel.

## Tab

A part of a protopractice that you click on, like a chapter. A tab can have subtabs: a second row
of tabs that appears inside a tab.

## Tandem school

The partner school your school works with in a protopractice.

## Template

The model that the SMASCH platform copies when a teacher starts a protopractice. Also:
protopractice template. In the web app it is called **Protopractice type**. In the Strapi admin
panel it appears as **-> PP Template**. In the code: `pp-template`.

## WCAG

The "Web Content Accessibility Guidelines" — worldwide rules for making websites usable for
everyone.

## Web app

The SMASCH platform's frontend: the Next.js application you use in the browser. It fetches its
content from the [CMS](#cms).
