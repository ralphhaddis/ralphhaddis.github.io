---
layout: post
title: "Simulating Window Smoke: 3D Fluid Dynamics in an Evening"
date: 2026-11-27 17:45:00 +0000
summary: "Combining a computational physics module with AI to build a real-time 3D Navier–Stokes smoke simulation in C."
math: true
---

{% include figure.html src="/assets/img/smoke-window-sim.png" alt="3D smoke plume flowing through a window with airflow cross-sections and velocity arrows" caption="Real-time 3D smoke simulation and airflow cross-sections from smoke-window-sim." tint=true %}

Watching smoke flow into and out of a window got me thinking about how fluids behave in this situation. I am taking a computational physics module at university, learning the fundamentals of turning differential equations into simulations, so I thought it would be interesting to combine what I am learning with AI to simulate the dynamics of the situation.

## The Physics and Solver

The physics comes down to a handful of partial differential equations. Air is treated as incompressible ($\nabla \cdot \mathbf{u} = 0$), and its motion is governed by the Navier–Stokes momentum equation with the Boussinesq approximation for buoyancy:

<div>
$$\frac{\partial \mathbf{u}}{\partial t} + (\mathbf{u}\cdot\nabla)\mathbf{u} = -\nabla\phi + \nabla\cdot(2\nu_{\mathrm{eff}}\mathbf{S}) + g(\beta\theta - \alpha_s c)\,\hat{\mathbf{z}}$$
</div>

Here $\mathbf{u}$ is the air velocity, $\phi$ is the pressure term, $\nu\_{\mathrm{eff}}$ accounts for friction and turbulent mixing, and $g(\beta\theta - \alpha\_s c)\\,\hat{\mathbf{z}}$ handles buoyancy so warm air rises and denser smoke sinks. Both heat and smoke concentration ($q$) then follow a transport equation as they get carried by the air and diffuse outwards:

<div>
$$\frac{\partial q}{\partial t} + \nabla\cdot(\mathbf{u}q) = \nabla\cdot(D_q\nabla q) + s_q$$
</div>

To solve these numerically, the room and the air outside are split into a 3D grid of cubes. A two-stage Runge–Kutta method steps everything forward in time, while a 3D Poisson equation (sped up with multigrid) balances the pressure at every step so $\nabla \cdot \mathbf{u} = 0$ holds. The solver runs in C so it is fast enough to stream live into a 3D browser viewer on my laptop ([code on GitHub](https://github.com/ralphhaddis/smoke-window-sim)).

## Directing the Simulation

The specific question I wanted to answer was how the height of the smoke source relative to the window affects where the smoke ends up. I knew that on a cold day, the indoor air pressure (relative to the colder air outside) is higher near the top of the window and lower near the bottom. Because of that, smoke generated higher up should naturally flow out, while smoke released lower down gets pulled back inside by the cold air rushing in. Seeing this in a more rigorous way, and being able to play with variables, was the inspiration for this project.

Getting a decent simulation was not just a case of one-shotting a prompt. The first version the AI produced did not use any rigorous scientific methods at all; it was essentially an animation. Using what I knew about how a simulation like this is supposed to work, I was able to direct it—advising it on which governing equations it needed to solve, how to handle edge cases and boundary conditions (like getting the outdoor area to act similarly to an ‘infinite’ space), and what it had to do to avoid numerical errors and instabilities (such as using adaptive timesteps and conserving flow properly).

Once the physics was properly in place, I could test my intuition and answer all the follow-up questions I had just by adjusting parameters like the position of the source, the window angle, temperature, or wind speed.

This whole 3D fluid dynamics simulation came together in one evening (albeit a long one). It really highlights the shift we are in: with a bit of technical background, good prompting, and clear direction, a decent AI model lets you spin up custom simulations and properly answer technical questions. Up until now, this would have been a random question in the back of my mind that never got any serious attention. Now I have access to a pro-grade fluid simulation that has been able to give me intuition on how solutions to these equations actually look.
