---
layout: post
title: "Maintaining Interpretability When Working With AI"
date: 2026-11-26
summary: "Why translating messy real-world problems into verifiable ones—and keeping your own understanding intact—matters as AI tools get smarter."
---

{% include figure.html src="/assets/img/posts/hexagonal-orchard-n5.svg" alt="Hexagonal orchard of order n = 5 showing 60 visible points, 30 hidden points blocked along lines of sight, and the centre point" caption="Hexagonal Orchard for order n = 5" diagram=true %}

A couple of weeks ago, Levent Alpöge at Anthropic announced that he’d found a proof of the Riemann hypothesis working with Claude. Frontier labs have been tackling research-level maths with Lean for a while, so this didn’t come from nowhere, but I don’t think many of us expected it so soon.

That same weekend I worked on a hackathon challenge called *Mech Royale* ([final GitHub submission](https://github.com/ralphhaddis/kestrel-7x)), where judging was completely automated against a live leaderboard. Because the agent had a clear goal and a reliable way to check its progress, it improved much faster once I stopped micromanaging it and let it explore ideas on its own.

Seeing both of those things side by side made something click. AI is already technically smarter than us in plenty of ways, and as a tool it can explore far more possibilities than I ever could manually when it knows its goals and restrictions. To use AI effectively, breaking down a science or engineering problem into a clearly defined goal to optimise for, as well as clear boundaries that should not be crossed, is the key skill.

One of the best ways I’ve found to practise this is Project Euler, an online catalogue of tough maths problems. My favourite problem being #351, *Hexagonal Orchards*: you’re given a hexagonal grid of around 30 quadrillion points and asked how many are blocked from view from the centre. At that scale, simulating the geometry directly isn't an option. I spent a long time working through this one on paper and went down plenty of wrong paths before making progress. Eventually, using the symmetry of the hexagon and mapping lines of sight to fractions reduced the geometry down to a number theory problem involving Euler's totient function. Once I had that concrete set of functions to compute, I handed the implementation off to AI (although the LLMs back then were vastly less smart than our models now)—the final script ran in 1.19 seconds and matched the test cases straight away.

Modern models can already solve much harder maths than this one on their own, so the point of working this way is not to get the answer the quickest or easiest. We are quickly realising that reaching the answer is not the goal. As these tools carry over into science and technology with real-world consequences, interpretability matters just as much as getting the right result. Doing the translation from the abstract problem to computation yourself—and using AI as the tool for implementation and iteration—is how you stay on top of why a solution works instead of ending up with a black box.
