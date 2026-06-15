/* ============================================================
 * RENDER — populates the page from window.CONTENT.
 * Must load after content.js and before plane.js.
 * ============================================================ */
(function(){
  const C=window.CONTENT;
  const $=id=>document.getElementById(id);

  document.title=C.meta.pageTitle;

  /* HUD */
  $('hudTitle').textContent=C.hud.titleLine1;
  $('hudSub').textContent=C.hud.titleLine2;
  $('skipBtn').textContent=C.hud.skipButton;
  $('gotobase').textContent=C.hud.goToBaseButton;
  $('howtoText').innerHTML=C.howto;
  $('continue').innerHTML=C.messages.continuePrompt;

  /* hero */
  $('heroFig').textContent=C.hero.figLabel;
  $('heroName').textContent=C.hero.name;
  $('heroRole').textContent=C.hero.role;
  $('heroSubtitle').textContent=C.hero.subtitle;
  $('heroDim').textContent=C.hero.dimLabel;
  $('padLabel1').textContent=C.hero.padLabel;

  /* about */
  $('aboutFig').textContent=C.about.figLabel;
  $('aboutHeading').textContent=C.about.heading;
  $('aboutText').innerHTML=
    C.about.paragraphs.map(p=>`<p>${p}</p>`).join('')+
    `<p class="hand quote">${C.about.quote}</p>`;
  $('specRows').innerHTML=
    C.about.specs.map(s=>`<tr><td>${s.label}</td><td>${s.value}</td></tr>`).join('');

  /* work */
  $('workFig').textContent=C.work.figLabel;
  $('blueprints').innerHTML=C.work.entries.map(e=>`
    <div class="bp" data-fig="${e.figLabel}">
      <span class="corner c1"></span><span class="corner c2"></span><span class="corner c3"></span><span class="corner c4"></span>
      <div class="role">${e.role}</div>
      <div class="org">${e.org}</div>
      <p>${e.description}</p>
    </div>`).join('');

  /* skills */
  $('skillsFig').textContent=C.skills.figLabel;
  $('toolbench').innerHTML=C.skills.groups.map(g=>`
    <div class="tool">
      <h4>${g.title}</h4>
      <ul>${g.items.map(i=>`<li>${i}</li>`).join('')}</ul>
    </div>`).join('');

  /* contact */
  $('contactFig').textContent=C.contact.figLabel;
  $('contactHeading').textContent=C.contact.heading;
  $('contactSub').textContent=C.contact.subheading;
  const link=$('contactLink');
  link.textContent=C.contact.linkLabel;
  link.href=C.contact.linkUrl;
  $('padLabel2').textContent=C.contact.padLabel;

  /* footer */
  $('footerText').textContent=C.footer;
})();
