---
layout: post
title: "P vs NP - and what it means for quantum computing"
date: 2026-11-27
summary: "My take on one of the most influential Millennium Prize problems, and how it changes the field of quantum computing."
---

{% include figure.html src="/assets/img/posts/majorana-2.jpg" alt="Microsoft Majorana 2 topological quantum processing unit" caption="Microsoft’s Majorana 2 topological quantum processing unit." tint=true %}

**Public bet:** In the next few months, one of the frontier labs will solve **P vs NP**. In fact, I wouldn’t be surprised if they are currently holding back a major cryptography breakthrough. Although I’m not much of a gambler, I was keen to put some money on a prediction market to solidify my beliefs (UK restrictions didn’t allow me).

{% include figure.html src="/assets/img/posts/polymarket-p-vs-np.jpg" alt="Polymarket bet card for AI solving P versus NP in 2026 showing Yes at 7.5 cents, $100 to win $1,211.21, and a restricted region notice" caption="Polymarket odds on AI solving P vs NP in 2026, taken on 25-11-26." compact=true %}

There is a lot to say about this, but I want to focus on the impact this proof will have on quantum computing.

## If P &ne; NP

The general consensus among computer scientists and mathematicians is that **P &ne; NP**; in other words, just because an answer is easy for a classical computer to check (NP) doesn’t mean it is easy to find (P). Systems like RSA encryption depend on this—it is the expected outcome. Proving it wouldn’t guarantee RSA is safe forever, but in this case we have no immediate security threat.

It would also confirm that classical computers have real limits, leaving a lot of important problems out of reach. This is where quantum computing comes in. There is a growing list of problems that quantum computers can solve quickly (known as the **BQP** class) where classical machines struggle. These range from factorising large numbers (sitting in the intersection between NP and BQP) to simulating quantum systems for chemistry and drug discovery. If P &ne; NP, we will see a growing dependence on these machines to tackle the problems classical computers can’t.

## If P = NP

This is a scarier scenario to be in, at least temporarily. Assuming the proof leads to practical algorithms (which is not a given), it would open the floodgates to bad actors, giving a green light to start undermining our key systems (encryption being the obvious one). However, once we make it through this initial chaos, we would discover massive opportunities in a large set of key fields of research.

A natural next question is: **will P = NP diminish the need for quantum computers?** The answer is almost certainly no. Some problems where quantum computers hold the advantage, like factorisation, would gain classical shortcuts. Even so, BQP and NP are still believed to be distinct, meaning quantum machines can solve problems that go beyond NP. We will likely unlock exciting speed-ups in some really important areas, but there will always still be a demand for algorithms like Hamiltonian simulation to carry out materials science research. As far as we know **BQP &ne; NP**, and as long as this is the case there will be value in quantum.

---

The progress in maths in the last few months has been astounding. I write this post as a curious outsider who is interested in where we are heading in maths and the implications it will have on technology and society. I have been closely following the recent proofs published by the two big AI labs, as well as the thoughts of credible minds in the field such as Terence Tao and Scott Aaronson. I am currently studying cryptography and number theory, but I am by no means an expert in computational complexity, this problem, or its wider implications. Any corrections or thoughts are kindly welcomed.
