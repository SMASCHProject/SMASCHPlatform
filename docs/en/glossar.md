# Glossary

> **For:** All audiences
>
> **Translated from:** [de/glossar.md](../de/glossar.md), as of 2026-10-29

This page explains words that come up often in the docs. Each entry has one sentence in plain
language.

## Account type

The base type of an account in the code (`accountType`): a [group account](#group-account)
(`pupils_group`), an admin account (`admin`) or a normal member account.

## Admin panel

The second login of the SMASCH platform, where admins and editors manage project templates, partners and other content.
It belongs to the program Strapi, which stores all content of the SMASCH platform.

## API token

A key the [web app](#web-app)'s server uses to call the [CMS](#cms) when nobody is logged in — for
example during login, registration or for the partner list. In the code: `STRAPI_API_TOKEN`.

## ARIA

Extra HTML attributes that tell a screen reader what an element is and what state it's in. The
abbreviation stands for "Accessible Rich Internet Applications".

## Board

A building block where participants and members write, e.g. posts, post-its or answers to questions.

## Board entry

Something a person writes on a board: a post, a post-it, an answer to a question or a meeting.

## Building block

One piece of content inside a tab, e.g. a text, a video or a board for post-its. In the UI, a
building block is sometimes called a "section".

## CMS

The content management system that holds all of the SMASCH platform's content: partners, accounts, projects
and [project templates](#project-template). The SMASCH platform uses Strapi 5 for it; the [web app](#web-app) fetches the content
over a REST interface. See also [admin panel](#admin-panel).

## Group account

One login that a whole class or group of participants shares in a project. In the code: an account
with the type `pupils_group`.

## JWT

A "JSON Web Token": a signed pass that a logged-in person uses to identify themselves to the
[CMS](#cms). The SMASCH platform keeps it only on the server, never in the browser.

## Meeting

A scheduled appointment in a [project](#project) that someone announces with date, time and place. Technically it is a kind of [board entry](#board-entry); in the code: `meeting`.

## Member

A person with their own account at a [partner](#partner): they take part in [projects](#project) and — depending on their [partner edit rights](#partner-edit-rights) — may edit the partner page, start projects and manage accounts; more than a [group account](#group-account), less than an admin account. Where confusion with group accounts is possible, also: **individual member**. In the code: account type `teacher`; within a project `members` or `owners`.

## Partner

A partner that takes part on the platform: it has members, and two partners together form a [project](#project). Its counterpart is the [tandem partner](#tandem-partner); in the code: `school`.

## Partner edit rights

A member's right to edit their own partner's page: `editor` or `admin`. In the code:
`schoolEditRights`.

## Permission

A role's right in the [CMS](#cms) to call an action at all — one checkbox per action in the Strapi
plugin "Users & Permissions". Whether the person may run the action on **this** record is then
checked by the [policy](#policy).

## Policy

A rule in the [CMS](#cms) that checks whether **this** person may run an action on **this** record.
It takes effect after the [permission](#permission) has allowed the action in principle.

## Project

The shared workspace where two partners collaborate in the SMASCH platform. German: Projekt. In the code: `protopractic` (formerly "protopractice").

## Project owner

An [individual member](#member) who can change, finish and delete a project. In the UI: "administrator rights". In
the code: `owners`.

## Screen reader

A program that reads out what's on the screen — for people who can't see well or at all.

## Session

A person's login in the [web app](#web-app). The SMASCH platform stores it in an encrypted cookie and extends it
on every request.

## SMASCH

The research and development project "Smarte Schulen" (smart schools) and its idea: schools
shape their organisation and teaching together in a culture of digitality. The
[SMASCH platform](#smasch-platform) came out of the project. When we mean the software, we always
write "SMASCH platform". German: SMASCH.

## SMASCH platform

The software this documentation is about: the [web app](#web-app) and the [CMS](#cms). Tandem
schools use it to work on protopractices together. After the first mention, "the platform" is
enough. German: SMASCH-Plattform. See also [SMASCH](#smasch).

## Tab

A section of a project that you click through, like a chapter. A tab can have subtabs: a
second row of tabs that appears below it.

## Tandem partner

The partner your own partner works with in a project.

## Project template

The model that the SMASCH platform copies when a member starts a project. In the
UI: "Project type". In the code: `pp-template`.

## WCAG

The "Web Content Accessibility Guidelines" — worldwide rules for making websites usable for
everyone.

## Web app

The SMASCH platform's frontend: the Next.js application you use in the browser. It fetches its content from the
[CMS](#cms).
