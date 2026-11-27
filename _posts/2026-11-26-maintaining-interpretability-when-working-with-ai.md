---
layout: post
title: "Maintaining Interpretability When Working With AI"
date: 2026-11-26
summary: "Why translating messy real-world problems into verifiable ones—and keeping your own understanding intact—matters as AI tools get smarter."
---

A couple of weeks ago, Levent Alpöge at Anthropic announced that he’d found a proof of the Riemann hypothesis working with Claude. Frontier labs have been tackling research-level maths with Lean for a while, so this didn’t come from nowhere, but I don’t think many of us expected it so soon.

That same weekend I worked on a hackathon challenge called *Mech Royale* ([final submission](https://lnkd.in/eeGmGZdj)), where judging was completely automated against a live leaderboard. Because the agent had a clear goal and a reliable way to check its progress, it improved much faster once I stopped micromanaging it and let it explore ideas on its own.

Seeing both of those things side by side made something click for me. AI is already technically smarter than us in plenty of ways, and as a tool it can explore far more possibilities than I ever could manually—*when* the problem is verifiable. Most real problems in physics, science, and engineering aren't naturally structured like that. The human skill that actually matters is translating a messy, chaotic real-world problem into something structured and verifiable that an LLM can compute and iterate on.

One of the best ways I’ve found to practise this is Project Euler. A good example I solved a while ago was Problem 351, *Hexagonal Orchards*: you’re given a hexagonal grid of around 30 quadrillion points and asked how many are blocked from view from the centre. At that scale, simulating the geometry directly isn't an option. I spent a long time working through this one on paper and went down plenty of wrong paths before anything clicked. Eventually, using the symmetry of the hexagon and mapping lines of sight to fractions reduced the geometry down to a number theory problem involving Euler's totient function. Once I had that concrete set of functions to compute, I handed the implementation off to AI—the final script ran in 1.19 seconds and matched the test cases straight away ([code and visualisations](https://lnkd.in/eEbgU4bK)).

{% include figure.html src="/assets/img/hexagonal-orchard-n5.svg" alt="Hexagonal orchard of order n = 5 showing 60 visible points, 30 hidden points blocked along lines of sight, and the centre point" caption="Hexagonal Orchard for order n = 5 (H(5) = 30 hidden points), generated from project-euler-351." diagram=true %}

Models can already solve much harder maths than that on their own, so the point of working this way isn't that the AI needed my help to get the answer. It's that simply reaching an answer isn't always the real goal. As these tools carry over into science and technology with real-world consequences, interpretability matters just as much as getting the right result. Doing the translation from the abstract problem to computation yourself—and using AI as the tool for implementation and iteration—is how you stay on top of why a solution works instead of ending up with a black box.
