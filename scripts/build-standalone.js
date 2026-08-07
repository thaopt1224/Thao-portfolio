// Generates a single, dependency-free standalone/index.html that reproduces
// the site's content (Home/About/Projects/Contact) without React/MUI, so it
// can be opened directly via file:// with no build step or server.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const outFile = path.join(root, 'standalone', 'index.html');

function extractObjectLiteral(source, startMarker) {
  const start = source.indexOf(startMarker);
  if (start === -1) throw new Error(`Marker not found: ${startMarker}`);
  const braceStart = start + startMarker.length; // points at '{'
  const closeIdx = source.lastIndexOf('};');
  if (closeIdx === -1 || closeIdx < braceStart) throw new Error(`Closing "};" not found for: ${startMarker}`);
  return source.slice(braceStart, closeIdx + 1); // include closing '}', exclude ';'
}

function toDataUri(filePath) {
  const ext = path.extname(filePath).toLowerCase().replace('.', '');
  const mime = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png' }[ext] || 'application/octet-stream';
  return `data:${mime};base64,${fs.readFileSync(filePath).toString('base64')}`;
}

function main() {
  const profileSrc = fs.readFileSync(path.join(root, 'src/data/profile.ts'), 'utf8');
  const profileDataLiteral = extractObjectLiteral(profileSrc, 'export const profileData: Profile = ').trim();

  const i18nSrc = fs.readFileSync(path.join(root, 'src/i18n.ts'), 'utf8');
  const resourcesLiteral = extractObjectLiteral(i18nSrc, 'const resources = ').trim();

  const avatarDataUri = toDataUri(path.join(root, 'src/assets/avatar.JPG'));
  const backgroundDataUri = toDataUri(path.join(root, 'src/assets/background.jpg'));

  const html = renderTemplate({ profileDataLiteral, resourcesLiteral, avatarDataUri, backgroundDataUri });

  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, html);
  const sizeKb = (fs.statSync(outFile).size / 1024).toFixed(0);
  console.log(`Standalone file written to ${path.relative(process.cwd(), outFile)} (${sizeKb} KB)`);
}

function renderTemplate({ profileDataLiteral, resourcesLiteral, avatarDataUri, backgroundDataUri }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>thaopt.1224</title>
<style>
  :root {
    --primary: #FF5722;
    --primary-light: #FF8A65;
    --bg: #121212;
    --paper: #1E1E1E;
    --text: #FFFFFF;
    --text-secondary: #B0B0B0;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: var(--bg);
    color: var(--text);
    font-family: "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  a { color: inherit; }
  header {
    position: fixed;
    top: 0; left: 0; right: 0;
    z-index: 10;
    background: #212121;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 24px;
    height: 64px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.4);
  }
  header .brand { font-weight: 600; font-size: 1.1rem; }
  nav { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  nav button.nav-link {
    background: none;
    border: none;
    color: var(--text);
    font: inherit;
    font-weight: 600;
    padding: 8px 12px;
    border-radius: 8px;
    cursor: pointer;
  }
  nav button.nav-link:hover, nav button.nav-link.active { color: var(--primary); }
  select#langSelect {
    background: #212121;
    color: var(--text);
    border: 1px solid #555;
    border-radius: 8px;
    padding: 6px 10px;
    font: inherit;
    cursor: pointer;
  }
  main { padding-top: 64px; }
  section { display: none; }
  section.active { display: block; }
  .container { max-width: 1100px; margin: 0 auto; padding: 48px 24px; }
  h1, h2, h3 { margin: 0 0 12px; }
  h2.section-title { text-align: center; color: var(--primary); font-size: 2rem; margin-bottom: 40px; }
  h3.subsection-title { display: flex; align-items: center; gap: 8px; color: var(--text); font-size: 1.4rem; }

  #home-section { min-height: 100vh; position: relative; overflow: hidden; }
  #home-section::before {
    content: ""; position: absolute; inset: 0;
    background-image: url('${backgroundDataUri}');
    background-size: cover; background-position: center;
    filter: brightness(0.5); z-index: 0;
  }
  #home-section::after {
    content: ""; position: absolute; inset: 0;
    background: linear-gradient(135deg, rgba(26,26,26,0.7) 0%, rgba(33,33,33,0.7) 100%);
    z-index: 1;
  }
  .home-grid {
    position: relative; z-index: 2;
    display: flex; flex-wrap: wrap; align-items: center; gap: 40px;
    min-height: 100vh; padding: 96px 24px 48px;
  }
  .home-main { flex: 1 1 480px; }
  .home-name {
    font-size: clamp(2.2rem, 5vw, 3.5rem);
    font-weight: 700;
    background: linear-gradient(45deg, #FF5722, #FF8A65);
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
    margin-bottom: 8px;
  }
  .home-title { font-size: clamp(1.4rem, 3vw, 2rem); color: var(--primary); margin-bottom: 16px; }
  .home-about { max-width: 600px; font-size: 1.1rem; line-height: 1.8; color: rgba(255,255,255,0.9); margin-bottom: 32px; }
  .home-buttons { display: flex; gap: 16px; flex-wrap: wrap; }
  .btn {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 12px 28px; border-radius: 30px; font-weight: 600;
    text-decoration: none; cursor: pointer; font-size: 1rem;
    transition: transform 0.15s ease;
  }
  .btn:hover { transform: translateY(-2px); }
  .btn-filled { background: var(--primary); color: #fff; border: none; box-shadow: 0 4px 20px rgba(255,87,34,0.3); }
  .btn-outline { background: transparent; color: var(--primary); border: 2px solid var(--primary); }
  .home-avatar-wrap { flex: 1 1 260px; display: flex; justify-content: center; position: relative; z-index: 2; }
  .home-avatar {
    width: 260px; height: 260px; border-radius: 50%;
    object-fit: cover; object-position: center 15%;
    border: 4px solid var(--primary);
    box-shadow: 0 0 30px rgba(255,87,34,0.3);
  }

  .card { background: var(--paper); border-radius: 12px; padding: 24px; margin-bottom: 24px; }
  .card h4 { margin: 0 0 4px; font-size: 1.25rem; }
  .card .meta { color: var(--primary); margin-bottom: 4px; }
  .card .date { color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 8px; }
  .chip-row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
  .chip {
    border: 1px solid var(--primary); color: var(--primary);
    border-radius: 16px; padding: 4px 12px; font-size: 0.85rem;
  }
  .grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px; }
  .lang-box { border: 1px solid var(--primary); border-radius: 8px; padding: 16px; }
  .lang-box .level { color: var(--primary); }

  .projects-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 24px; }
  .project-card { background: var(--paper); border-radius: 12px; overflow: hidden; display: flex; flex-direction: column; }
  .project-card img { width: 100%; height: 180px; object-fit: cover; }
  .project-card .body { padding: 20px; flex: 1; display: flex; flex-direction: column; }
  .project-card .body p { color: var(--text-secondary); flex: 1; }
  .project-card .actions { padding: 12px 20px; display: flex; gap: 12px; }
  .project-card .actions a { color: var(--primary); font-weight: 600; text-decoration: none; font-size: 0.9rem; }

  .contact-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 24px; }
  .contact-row { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
  .contact-row .icon { color: var(--primary); font-size: 1.3rem; width: 24px; text-align: center; }

  @media (max-width: 600px) {
    header { flex-wrap: wrap; height: auto; padding: 12px; }
    main { padding-top: 96px; }
  }
</style>
</head>
<body>
<header>
  <div class="brand">thaopt.1224</div>
  <nav id="mainNav">
    <button class="nav-link" data-route="home" data-vi="Trang chủ" data-en="Home" data-ja="ホーム" data-zh="主页">Home</button>
    <button class="nav-link" data-route="about" data-vi="Giới thiệu" data-en="About" data-ja="紹介" data-zh="关于">About</button>
    <button class="nav-link" data-route="projects" data-vi="Dự án" data-en="Projects" data-ja="プロジェクト" data-zh="项目">Projects</button>
    <button class="nav-link" data-route="contact" data-vi="Liên hệ" data-en="Contact" data-ja="連絡先" data-zh="联系">Contact</button>
    <select id="langSelect">
      <option value="vi">VI</option>
      <option value="en" selected>EN</option>
      <option value="ja">日本語</option>
      <option value="zh">中文</option>
    </select>
  </nav>
</header>

<main>
  <section id="home-section" class="active">
    <div class="home-grid">
      <div class="home-main">
        <h1 class="home-name" id="homeName"></h1>
        <div class="home-title" id="homeTitle"></div>
        <p class="home-about" id="homeAbout"></p>
        <div class="home-buttons">
          <a class="btn btn-filled" id="homeGithub" target="_blank">GitHub</a>
          <a class="btn btn-outline" id="homeLinkedin" target="_blank">LinkedIn</a>
        </div>
      </div>
      <div class="home-avatar-wrap">
        <img class="home-avatar" src="${avatarDataUri}" alt="avatar" />
      </div>
    </div>
  </section>

  <section id="about-section">
    <div class="container">
      <h2 class="section-title" data-vi="Giới Thiệu" data-en="About" data-ja="紹介" data-zh="关于"></h2>

      <h3 class="subsection-title" data-vi="Học Vấn" data-en="Education" data-ja="学歴" data-zh="学历"></h3>
      <div id="educationList"></div>

      <h3 class="subsection-title" data-vi="Kinh Nghiệm Làm Việc" data-en="Work Experience" data-ja="職務経歴" data-zh="工作经历" style="margin-top:40px;"></h3>
      <div id="experienceList"></div>

      <h3 class="subsection-title" data-vi="Bằng Cấp & Chứng Chỉ" data-en="Certificates" data-ja="資格" data-zh="证书" style="margin-top:40px;"></h3>
      <div class="grid-2" id="certificateList"></div>

      <h3 class="subsection-title" data-vi="Ngoại Ngữ" data-en="Languages" data-ja="言語" data-zh="语言" style="margin-top:40px;"></h3>
      <div class="grid-2" id="languageList"></div>

      <h3 class="subsection-title" data-vi="Kỹ Năng" data-en="Skills" data-ja="スキル" data-zh="技能" style="margin-top:40px;"></h3>
      <div class="card"><div class="chip-row" id="skillList"></div></div>
    </div>
  </section>

  <section id="projects-section">
    <div class="container">
      <h2 class="section-title" data-vi="Các Dự Án" data-en="Projects" data-ja="プロジェクト" data-zh="项目"></h2>
      <div class="projects-grid" id="projectsList"></div>
    </div>
  </section>

  <section id="contact-section">
    <div class="container">
      <h2 class="section-title" data-vi="Liên Hệ" data-en="Contact" data-ja="連絡先" data-zh="联系"></h2>
      <div class="contact-grid">
        <div class="card">
          <h4 data-vi="Thông Tin Liên Hệ" data-en="Contact Information" data-ja="連絡情報" data-zh="联系信息"></h4>
          <div class="contact-row"><span class="icon">&#9993;</span><a id="contactEmail" href="#"></a></div>
          <div class="contact-row"><span class="icon">&#9742;</span><a id="contactPhone" href="#"></a></div>
          <div class="contact-row"><span class="icon">&#128205;</span><span id="contactLocation"></span></div>
        </div>
        <div class="card">
          <h4 data-vi="Mạng Xã Hội" data-en="Social Network" data-ja="ソーシャルネットワーク" data-zh="社交网络"></h4>
          <div class="contact-row"><span class="icon">&#9737;</span><a id="contactGithub" target="_blank">GitHub</a></div>
          <div class="contact-row"><span class="icon">&#9737;</span><a id="contactLinkedin" target="_blank">LinkedIn</a></div>
          <div class="contact-row"><span class="icon">&#9737;</span><a href="https://www.facebook.com/thaopt.1224/" target="_blank" data-vi="Facebook" data-en="Facebook" data-ja="Facebook" data-zh="Facebook"></a></div>
          <div class="contact-row"><span class="icon">&#9737;</span><a href="https://www.instagram.com/thaopt.1224/" target="_blank" data-vi="Instagram" data-en="Instagram" data-ja="Instagram" data-zh="Instagram"></a></div>
        </div>
      </div>
    </div>
  </section>
</main>

<script>
const profileData = ${profileDataLiteral};
const i18nResources = ${resourcesLiteral};
let currentLang = 'en';

function t(path) {
  const parts = path.split('.');
  let node = i18nResources[currentLang].translation;
  for (const p of parts) node = node[p];
  return node;
}

function applyStaticTranslations() {
  document.querySelectorAll('[data-' + currentLang + ']').forEach(el => {
    el.textContent = el.dataset[currentLang];
  });
}

function renderHome() {
  document.getElementById('homeName').textContent = profileData.name[currentLang];
  document.getElementById('homeTitle').textContent = profileData.title[currentLang];
  document.getElementById('homeAbout').textContent = profileData.about[currentLang];
  document.getElementById('homeGithub').href = profileData.github;
  document.getElementById('homeLinkedin').href = profileData.linkedin;
}

function renderAbout() {
  document.getElementById('educationList').innerHTML = profileData.education.map(edu => \`
    <div class="card">
      <h4>\${edu.school[currentLang]}</h4>
      <div class="meta">\${edu.degree[currentLang]} - \${edu.field[currentLang]}</div>
      <div class="date">\${edu.startDate} - \${edu.endDate}</div>
      <div>\${edu.description[currentLang]}</div>
    </div>\`).join('');

  document.getElementById('experienceList').innerHTML = profileData.workExperience.map(exp => \`
    <div class="card">
      <h4>\${exp.role[currentLang]} — \${exp.company[currentLang]}</h4>
      <div class="meta">\${exp.location[currentLang]}</div>
      <div class="date">\${exp.startDate} - \${exp.endDate[currentLang]}</div>
      <div>\${exp.description[currentLang]}</div>
      <div class="chip-row">\${exp.technologies.map(tc => \`<span class="chip">\${tc}</span>\`).join('')}</div>
    </div>\`).join('');

  document.getElementById('certificateList').innerHTML = profileData.certificates.map(cert => \`
    <div class="card">
      <h4>\${cert.name[currentLang]}</h4>
      <div class="meta">\${cert.issuer[currentLang]}</div>
      <div class="date">\${cert.date}</div>
      <div>\${cert.description[currentLang]}</div>
    </div>\`).join('');

  document.getElementById('languageList').innerHTML = profileData.languages.map(lg => \`
    <div class="lang-box">
      <h4>\${lg.name[currentLang]}</h4>
      <div class="level">\${lg.level}</div>
      \${lg.certificate && lg.certificate[currentLang] ? \`<div class="date">\${lg.certificate[currentLang]}</div>\` : ''}
    </div>\`).join('');

  document.getElementById('skillList').innerHTML = profileData.skills.map(s => \`<span class="chip">\${s}</span>\`).join('');
}

function renderProjects() {
  document.getElementById('projectsList').innerHTML = profileData.projects.map(p => \`
    <div class="project-card">
      <img src="\${p.imageUrl}" alt="\${p.title[currentLang]}" loading="lazy" />
      <div class="body">
        <h4>\${p.title[currentLang]}</h4>
        <p>\${p.description[currentLang]}</p>
        <div class="chip-row">\${p.technologies.map(tc => \`<span class="chip">\${tc}</span>\`).join('')}</div>
      </div>
      <div class="actions">
        \${p.githubUrl ? \`<a href="\${p.githubUrl}" target="_blank">GitHub</a>\` : ''}
        \${p.demoUrl ? \`<a href="\${p.demoUrl}" target="_blank">Demo</a>\` : ''}
      </div>
    </div>\`).join('');
}

function renderContact() {
  const email = document.getElementById('contactEmail');
  email.textContent = profileData.email;
  email.href = 'mailto:' + profileData.email;

  const phone = document.getElementById('contactPhone');
  phone.textContent = profileData.phone;
  phone.href = 'tel:' + profileData.phone;

  document.getElementById('contactLocation').textContent = profileData.location[currentLang];
  document.getElementById('contactGithub').href = profileData.github;
  document.getElementById('contactLinkedin').href = profileData.linkedin;
}

function renderAll() {
  applyStaticTranslations();
  renderHome();
  renderAbout();
  renderProjects();
  renderContact();
}

function setRoute(route) {
  document.querySelectorAll('main > section').forEach(s => s.classList.remove('active'));
  document.getElementById(route + '-section').classList.add('active');
  document.querySelectorAll('#mainNav .nav-link').forEach(b => {
    b.classList.toggle('active', b.dataset.route === route);
  });
  window.location.hash = route;
}

document.getElementById('mainNav').addEventListener('click', e => {
  const btn = e.target.closest('.nav-link');
  if (btn) setRoute(btn.dataset.route);
});

document.getElementById('langSelect').addEventListener('change', e => {
  currentLang = e.target.value;
  renderAll();
});

const initialRoute = (window.location.hash || '#home').slice(1);
setRoute(['home', 'about', 'projects', 'contact'].includes(initialRoute) ? initialRoute : 'home');
renderAll();
</script>
</body>
</html>
`;
}

main();
