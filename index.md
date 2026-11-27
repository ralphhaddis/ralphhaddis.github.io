---
layout: default
use_rail: true
---
<section class="landing-intro" aria-label="Introduction">
  <p class="lead-statement">
    Curious builder studying Maths &amp; Physics at Bath—turning hard problems into useful software.
  </p>

  <div class="intro-actions">
    <a class="action-btn action-primary" href="{{ '/cv/' | relative_url }}">View CV</a>
    <a class="action-btn action-linkedin" href="{{ site.author.linkedin }}" target="_blank" rel="noopener noreferrer">
      <svg class="btn-icon" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M3.5 5.5H1.2v8.3h2.3V5.5zM2.35 1.8a1.35 1.35 0 1 0 0 2.7 1.35 1.35 0 0 0 0-2.7zM14.8 9.1c0-2.5-1.3-3.8-3.2-3.8-1.4 0-2.1.8-2.5 1.4V5.5H6.9v8.3h2.3V9.5c0-1.1.4-2 1.6-2 1.1 0 1.7.8 1.7 2v4.3h2.3V9.1z"/></svg>
      LinkedIn <span class="ext" aria-hidden="true">&#8599;</span>
    </a>
    <a class="action-link" href="{{ '/writing/' | relative_url }}">Writing &rarr;</a>
  </div>
</section>

<section class="landing-section" aria-labelledby="recent-writing-heading">
  <div class="section-header">
    <h2 id="recent-writing-heading" class="section-kicker">Recent Writing</h2>
    <a class="section-more" href="{{ '/writing/' | relative_url }}">All writing &rarr;</a>
  </div>

  {% if site.posts.size > 0 %}
  <ul class="post-list">
    {% for post in site.posts limit:3 %}
    <li class="post-item">
      <a class="post-link" href="{{ post.url | relative_url }}">
        <span class="post-item-title">{{ post.title }}</span>
        <time class="post-item-date" datetime="{{ post.date | date_to_xmlschema }}">
          {{ post.date | date: "%b %Y" }}
        </time>
        {% if post.summary %}
        <p class="post-item-deck">{{ post.summary }}</p>
        {% endif %}
      </a>
    </li>
    {% endfor %}
  </ul>
  {% else %}
  <p class="site-bio">Notes and essays coming soon.</p>
  {% endif %}
</section>
