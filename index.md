---
layout: default
use_rail: true
---
<section class="landing-intro" aria-label="Introduction">
  <p class="lead-statement">
    Curious learner, figuring out how I best fit into a fast-changing world of technology.
  </p>

  <div class="intro-actions">
    <a class="action-btn action-primary" href="{{ '/cv/' | relative_url }}">View CV</a>
    <a class="action-btn action-linkedin" href="{{ site.author.linkedin }}" target="_blank" rel="noopener noreferrer" data-umami-event="linkedin-click">
      <svg class="btn-icon" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M3.5 5.5H1.2v8.3h2.3V5.5zM2.35 1.8a1.35 1.35 0 1 0 0 2.7 1.35 1.35 0 0 0 0-2.7zM14.8 9.1c0-2.5-1.3-3.8-3.2-3.8-1.4 0-2.1.8-2.5 1.4V5.5H6.9v8.3h2.3V9.5c0-1.1.4-2 1.6-2 1.1 0 1.7.8 1.7 2v4.3h2.3V9.1z"/></svg>
      LinkedIn <span class="ext" aria-hidden="true">&#8599;</span>
    </a>
  </div>
</section>

<section class="landing-section" aria-labelledby="popular-writing-heading">
  <div class="section-header">
    <h2 id="popular-writing-heading" class="section-kicker">Popular Writing</h2>
    {% if site.posts.size > 3 %}
    <a class="section-more" href="{{ '/writing/' | relative_url }}">All writing &rarr;</a>
    {% endif %}
  </div>

  {% include post-list.html limit=3 %}
</section>
