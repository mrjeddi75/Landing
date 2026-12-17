(() => {
  'use strict';
  const form = document.querySelector('#config-form');
  const tabs = [...document.querySelectorAll('.tab')];
  const panels = [...document.querySelectorAll('.panel')];
  const out = document.querySelector('#output-code');
  const errors = document.querySelector('#errors');
  const status = document.querySelector('#status');
  const copyBtn = document.querySelector('#copy');
  const downloadBtn = document.querySelector('#download');
  let mode = 'basic';
  let currentOutput = '';

  const value = (name) => String(new FormData(form).get(name) || '').trim();
  const setMode = (next) => {
    mode = next;
    tabs.forEach((tab) => {
      const active = tab.dataset.mode === mode;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    panels.forEach((panel) => {
      const active = panel.id === `panel-${mode}`;
      panel.classList.toggle('active', active);
      panel.hidden = !active;
    });
    clearResult();
  };
  const clearResult = () => {
    errors.hidden = true;
    errors.replaceChildren();
    status.className = 'status';
    status.textContent = 'فرم را بررسی و دکمه‌ی ساخت را انتخاب کنید.';
    out.textContent = '# خروجی پس از اعتبارسنجی ورودی‌ها اینجا نمایش داده می‌شود.\n# برای اجرای امن، ابتدا روی دستگاه آزمایشی بررسی کنید.';
    currentOutput = '';
    copyBtn.disabled = downloadBtn.disabled = true;
  };
  tabs.forEach((tab) => tab.addEventListener('click', () => setMode(tab.dataset.mode)));
  tabs.forEach((tab, i) => tab.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    const next = tabs[(i + 1) % tabs.length];
    next.focus(); next.click();
  }));

  const parseIPv4 = (raw) => {
    const chunks = raw.split('.');
    if (chunks.length !== 4 || chunks.some((part) => !/^\d{1,3}$/.test(part))) return null;
    const octets = chunks.map(Number);
    if (octets.some((n) => n < 0 || n > 255)) return null;
    return octets.reduce((sum, n) => (sum * 256 + n) >>> 0, 0);
  };
  const ipString = (n) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
  const parseCidr = (raw, errorsOut, label) => {
    const match = /^(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,2})$/.exec(raw);
    if (!match) { errorsOut.push(`${label}: قالب باید مانند 192.168.10.1/24 باشد.`); return null; }
    const ip = parseIPv4(match[1]); const prefix = Number(match[2]);
    if (ip === null || prefix < 8 || prefix > 30) { errorsOut.push(`${label}: برای DHCP، IPv4 معتبر با پیشوند /8 تا /30 وارد کنید.`); return null; }
    const mask = (0xffffffff << (32 - prefix)) >>> 0;
    const network = (ip & mask) >>> 0;
    const broadcast = (network | (~mask >>> 0)) >>> 0;
    if (ip === network || ip === broadcast) { errorsOut.push(`${label}: آدرس درگاه نباید آدرس شبکه یا broadcast باشد.`); return null; }
    return { ip, prefix, network, broadcast, cidr: `${ipString(network)}/${prefix}`, gateway: ipString(ip) };
  };
  const validatePool = (startText, endText, subnet, errorsOut) => {
    const start = parseIPv4(startText); const end = parseIPv4(endText);
    if (start === null || end === null) { errorsOut.push('بازه‌ی DHCP باید شامل دو آدرس IPv4 معتبر باشد.'); return null; }
    if (start > end) errorsOut.push('آدرس شروع DHCP باید از آدرس پایان کوچک‌تر یا مساوی باشد.');
    if (start <= subnet.network || end >= subnet.broadcast) errorsOut.push('بازه‌ی DHCP باید داخل subnet و خارج از network/broadcast باشد.');
    if (subnet.ip >= start && subnet.ip <= end) errorsOut.push('آدرس درگاه داخل بازه‌ی DHCP است؛ بازه را تغییر دهید تا تداخل آدرس رخ ندهد.');
    return { start: ipString(start), end: ipString(end) };
  };
  const interfaces = (raw, errorsOut, label) => {
    const list = raw.split(',').map((x) => x.trim()).filter(Boolean);
    if (!list.length) errorsOut.push(`${label}: حداقل یک اینترفیس وارد کنید.`);
    if (list.length > 32) errorsOut.push(`${label}: بیش از ۳۲ اینترفیس مجاز نیست.`);
    if (new Set(list.map((x) => x.toLowerCase())).size !== list.length) errorsOut.push(`${label}: اینترفیس تکراری وجود دارد.`);
    if (list.some((x) => !/^[A-Za-z0-9_.-]{1,32}$/.test(x))) errorsOut.push(`${label}: فقط حروف لاتین، عدد، نقطه، خط تیره و زیرخط برای نام اینترفیس مجاز است.`);
    return list;
  };
  const safeName = (raw, label, errorsOut) => {
    if (!/^[A-Za-z0-9][A-Za-z0-9_.-]{0,31}$/.test(raw)) errorsOut.push(`${label}: از حروف لاتین، عدد، نقطه، خط تیره و زیرخط استفاده کنید.`);
    return raw;
  };
  const dnsList = (raw, errorsOut) => {
    const entries = raw.split(',').map((x) => x.trim()).filter(Boolean);
    if (!entries.length || entries.length > 4 || entries.some((ip) => parseIPv4(ip) === null)) errorsOut.push('DNS: یک تا چهار آدرس IPv4 معتبر را با کاما جدا کنید.');
    return entries;
  };
  const q = (text) => `"${text.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
  const comment = '# ایجادشده با NetKit · قبل از اجرا روی روتر واقعی بازبینی و آزمایش کنید.';
  const rosVersion = () => document.querySelector('#ros-version').value;

  function buildBasic(err) {
    const identity = safeName(value('identity'), 'نام روتر', err);
    const wan = safeName(value('wan'), 'اینترفیس WAN', err);
    const bridge = safeName(value('bridge'), 'نام Bridge', err);
    const ports = interfaces(value('lanPorts'), err, 'پورت‌های LAN');
    if (ports.includes(wan)) err.push('اینترفیس WAN نباید هم‌زمان در پورت‌های LAN باشد.');
    if (ports.includes(bridge)) err.push('نام Bridge نباید در فهرست پورت‌های LAN باشد.');
    const subnet = parseCidr(value('cidr'), err, 'آدرس LAN');
    const dns = dnsList(value('dns'), err);
    const pool = subnet && validatePool(value('poolStart'), value('poolEnd'), subnet, err);
    if (err.length) return '';
    const lines = [comment, `# نسخه‌ی انتخاب‌شده: RouterOS v${rosVersion()} · syntax پایه بین v6/v7 مشترک است.`,
      `/system identity set name=${q(identity)}`,
      `/interface bridge add name=${q(bridge)} protocol-mode=rstp`,
      ...ports.map((port) => `/interface bridge port add bridge=${q(bridge)} interface=${q(port)}`),
      `/ip address add address=${subnet.gateway}/${subnet.prefix} interface=${q(bridge)} comment="LAN gateway"`,
      `/ip pool add name="pool-LAN" ranges=${pool.start}-${pool.end}`,
      `/ip dhcp-server network add address=${subnet.cidr} gateway=${subnet.gateway} dns-server=${dns.join(',')}`,
      `/ip dhcp-server add name="dhcp-LAN" interface=${q(bridge)} address-pool="pool-LAN" disabled=no`,
      `/ip dhcp-client add interface=${q(wan)} add-default-route=yes use-peer-dns=no disabled=no`,
      `/ip dns set servers=${dns.join(',')} allow-remote-requests=yes`,
      `/interface list add name="WAN"`,
      `/interface list add name="LAN"`,
      `/interface list member add list="WAN" interface=${q(wan)}`,
      `/interface list member add list="LAN" interface=${q(bridge)}`,
      `/ip firewall nat add chain=srcnat out-interface-list="WAN" action=masquerade comment="LAN internet access"`,
      `/ip firewall filter add chain=input action=accept connection-state=established,related,untracked comment="Allow established input"`,
      `/ip firewall filter add chain=input action=drop connection-state=invalid comment="Drop invalid input"`,
      `/ip firewall filter add chain=input action=accept in-interface-list="LAN" comment="Allow management from LAN"`,
      `/ip firewall filter add chain=input action=drop in-interface-list="WAN" comment="Block unsolicited WAN access to router"`,
      `/ip firewall filter add chain=forward action=accept connection-state=established,related,untracked comment="Allow established forwarding"`,
      `/ip firewall filter add chain=forward action=drop connection-state=invalid comment="Drop invalid forwarding"`,
      `/ip firewall filter add chain=forward action=accept in-interface=${q(bridge)} out-interface-list="WAN" comment="Allow LAN to WAN"`,
      `/ip firewall filter add chain=forward action=drop comment="Drop other forwarded traffic"`,
      '', '# بررسی قبل از اجرا:', '# - این سناریو برای روتر تازه/پیکربندی پاک طراحی شده؛ روی روتر موجود، add ممکن است تکراری یا متعارض باشد.', '# - قوانین firewall موجود ممکن است ترتیب و اثر این قوانین را تغییر دهند؛ IPv6 نیز جداگانه بررسی شود.', '# - قبل از اجرا بکاپ بگیرید؛ در اجرای از راه دور از Safe Mode و دسترسی جایگزین استفاده کنید.'
    ];
    return lines.join('\n');
  }

  function buildVlan(err) {
    const bridge = safeName(value('vBridge'), 'نام Bridge', err);
    const trunk = safeName(value('trunk'), 'پورت trunk', err);
    const access = safeName(value('access'), 'پورت access', err);
    const vlanId = Number(value('vlanId'));
    if (!Number.isInteger(vlanId) || vlanId < 1 || vlanId > 4094) err.push('شناسه‌ی VLAN باید عدد صحیح بین ۱ تا ۴۰۹۴ باشد.');
    if (trunk === access) err.push('پورت trunk و access باید متفاوت باشند.');
    if (bridge === trunk || bridge === access) err.push('نام Bridge باید با نام پورت‌ها متفاوت باشد.');
    const subnet = parseCidr(value('vCidr'), err, 'آدرس VLAN');
    const dns = dnsList(value('vDns'), err);
    const pool = subnet && validatePool(value('vPoolStart'), value('vPoolEnd'), subnet, err);
    if (err.length) return '';
    const vlanIf = `vlan${vlanId}`;
    return [comment, `# VLAN ${vlanId} · RouterOS v${rosVersion()}`, '# این خروجی فقط bridge/VLAN/IP/DHCP را می‌سازد؛ WAN و NAT در این سناریو پیکربندی نمی‌شوند.',
      `/interface bridge add name=${q(bridge)} protocol-mode=rstp vlan-filtering=no`,
      `/interface bridge port add bridge=${q(bridge)} interface=${q(trunk)} frame-types=admit-only-vlan-tagged`,
      `/interface bridge port add bridge=${q(bridge)} interface=${q(access)} pvid=${vlanId} frame-types=admit-only-untagged-and-priority-tagged`,
      `/interface bridge vlan add bridge=${q(bridge)} vlan-ids=${vlanId} tagged=${q(bridge)},${q(trunk)} untagged=${q(access)}`,
      `/interface vlan add name=${q(vlanIf)} vlan-id=${vlanId} interface=${q(bridge)}`,
      `/ip address add address=${subnet.gateway}/${subnet.prefix} interface=${q(vlanIf)} comment="VLAN ${vlanId} gateway"`,
      `/ip pool add name=${q(`pool-${vlanIf}`)} ranges=${pool.start}-${pool.end}`,
      `/ip dhcp-server network add address=${subnet.cidr} gateway=${subnet.gateway} dns-server=${dns.join(',')}`,
      `/ip dhcp-server add name=${q(`dhcp-${vlanIf}`)} interface=${q(vlanIf)} address-pool=${q(`pool-${vlanIf}`)} disabled=no`,
      `/ip dns set servers=${dns.join(',')} allow-remote-requests=yes`,
      `/interface bridge set ${q(bridge)} vlan-filtering=yes`,
      '', '# هشدار: VLAN filtering ممکن است دسترسی فعلی را قطع کند.', '# این طرح تک-VLAN برای سناریوی ساده است؛ مدیریت روتر و VLANهای دیگر را جداگانه طراحی کنید.', '# در سوئیچ/سمت مقابل، trunk باید VLAN را tagged و پورت کاربر untagged با PVID متناظر داشته باشد.', '# قبل از فعال‌سازی روی شبکه‌ی زنده، Safe Mode، بکاپ و دسترسی کنسول/محلی را آماده کنید.'
    ].join('\n');
  }

  const showErrors = (items) => {
    errors.replaceChildren();
    const ul = document.createElement('ul');
    items.forEach((item) => { const li = document.createElement('li'); li.textContent = item; ul.append(li); });
    errors.append(ul); errors.hidden = false;
    status.className = 'status bad'; status.textContent = 'ورودی‌ها نیاز به اصلاح دارند؛ هیچ خروجی تولید نشد.';
  };
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const issues = [];
    const script = mode === 'basic' ? buildBasic(issues) : buildVlan(issues);
    if (issues.length) { clearResult(); showErrors(issues); return; }
    currentOutput = script;
    out.textContent = script;
    status.className = 'status ok';
    status.textContent = `اعتبارسنجی ورودی‌ها انجام شد · ${mode === 'basic' ? 'راه‌اندازی پایه' : 'یک VLAN'} · RouterOS v${rosVersion()} · خروجی نیازمند بازبینی انسانی است.`;
    copyBtn.disabled = downloadBtn.disabled = false;
    document.querySelector('.output').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
  });
  copyBtn.addEventListener('click', async () => {
    if (!currentOutput) return;
    try { await navigator.clipboard.writeText(currentOutput); status.textContent = 'کانفیگ کپی شد. قبل از اجرا بازبینی را فراموش نکنید.'; }
    catch { status.textContent = 'کپی خودکار در دسترس نیست؛ متن خروجی را دستی انتخاب کنید.'; }
  });
  downloadBtn.addEventListener('click', () => {
    if (!currentOutput) return;
    const blob = new Blob([currentOutput], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a');
    a.href = url; a.download = `netkit-routeros-v${rosVersion()}-${mode}.rsc`; a.click();
    URL.revokeObjectURL(url);
  });
  form.addEventListener('input', () => { if (currentOutput) clearResult(); });
  document.querySelector('#ros-version').addEventListener('change', () => { if (currentOutput) clearResult(); });
})();
