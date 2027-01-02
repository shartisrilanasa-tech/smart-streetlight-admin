import React, { useState, useEffect } from 'react';
import './App.css';
import { db, auth, googleProvider } from './firebase';
import { signInWithPopup, signOut } from 'firebase/auth';
import { collection, doc, setDoc, getDoc, updateDoc, deleteDoc, addDoc, getDocs, onSnapshot } from 'firebase/firestore';

export default function App() {
  const [logged, setLogged] = useState(() => sessionStorage.getItem('ssl_admin_session') || '');
  const [sideTab, setSideTab] = useState('dash');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [authMsg, setAuthMsg] = useState('');
  const [hasAdmins, setHasAdmins] = useState(true);

  const [lights, setLights] = useState([]);
  const [techs, setTechs] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [logs, setLogs] = useState([]);
  const [logCutoff, setLogCutoff] = useState(0);
  const [profile, setProfile] = useState({ name: 'Admin', role: 'Street Light Admin', zone: 'Nizamabad Region', phone: '' });
  const [profileSaved, setProfileSaved] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPass, setNewAdminPass] = useState('');

  const [lightNo, setLightNo] = useState('');
  const [loc, setLoc] = useState('Nizamabad');
  const [st, setSt] = useState('');
  const [watts, setWatts] = useState('150');
  const [techId, setTechId] = useState('');
  const [techName, setTechName] = useState('');
  const [techPass, setTechPass] = useState('');
  const [selTechId, setSelTechId] = useState('');
  const [selLightId, setSelLightId] = useState('');
  const [faultReason, setFaultReason] = useState('');

  const e = React.createElement;

  const BrandLogo = (size = 38) => e('div', {
    style: {
      width: size, height: size, borderRadius: 12,
      background: 'linear-gradient(135deg, #f59e0b 0%, #2563eb 100%)',
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: '0 4px 14px rgba(245, 158, 11, 0.35)', flexShrink: 0
    }
  },
    e('svg', { width: size * 0.62, height: size * 0.62, viewBox: '0 0 24 24', fill: 'none', stroke: '#ffffff', strokeWidth: '2.2', strokeLinecap: 'round', strokeLinejoin: 'round' },
      e('path', { d: 'M9 18h6' }), e('path', { d: 'M10 22h4' }), e('path', { d: 'M12 2v2' }),
      e('path', { d: 'M4.93 4.93l1.41 1.41' }), e('path', { d: 'M19.07 4.93l-1.41 1.41' }),
      e('path', { d: 'M15.5 14a4.5 4.5 0 1 0-7 0c.6.7 1 1.5 1 2.5h5c0-1 .4-1.8 1-2.5z' })
    )
  );

  const NavIcon = (type) => {
    const paths = {
      dash: [e('rect', { x: 3, y: 3, width: 7, height: 7, rx: 1.5 }), e('rect', { x: 14, y: 3, width: 7, height: 7, rx: 1.5 }), e('rect', { x: 14, y: 14, width: 7, height: 7, rx: 1.5 }), e('rect', { x: 3, y: 14, width: 7, height: 7, rx: 1.5 })],
      lights: [e('path', { d: 'M9 18h6' }), e('path', { d: 'M10 22h4' }), e('path', { d: 'M15.5 14a4.5 4.5 0 1 0-7 0c.6.7 1 1.5 1 2.5h5c0-1 .4-1.8 1-2.5z' })],
      techs: [e('path', { d: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2' }), e('circle', { cx: 9, cy: 7, r: 4 }), e('path', { d: 'M23 21v-2a4 4 0 0 0-3-3.87' }), e('path', { d: 'M16 3.13a4 4 0 0 1 0 7.75' })],
      logs: [e('path', { d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' }), e('polyline', { points: '14 2 14 8 20 8' }), e('line', { x1: 16, y1: 13, x2: 8, y2: 13 }), e('line', { x1: 16, y1: 17, x2: 8, y2: 17 })],
      alerts: [e('path', { d: 'M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z' }), e('line', { x1: 12, y1: 9, x2: 12, y2: 13 }), e('line', { x1: 12, y1: 17, x2: 12.01, y2: 17 })],
      notif: [e('path', { d: 'M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9' }), e('path', { d: 'M13.73 21a2 2 0 0 1-3.46 0' })],
      reports: [e('line', { x1: 18, y1: 20, x2: 18, y2: 10 }), e('line', { x1: 12, y1: 20, x2: 12, y2: 4 }), e('line', { x1: 6, y1: 20, x2: 6, y2: 14 })],
      profile: [e('path', { d: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2' }), e('circle', { cx: 12, cy: 7, r: 4 })]
    };
    return e('svg', { width: 17, height: 17, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '2.1', strokeLinecap: 'round', strokeLinejoin: 'round', style: { flexShrink: 0 } }, ...(paths[type] || []));
  };

  const formatStamp = (ts) => {
    const d = ts ? new Date(ts) : new Date();
    return d.toLocaleDateString() + ' • ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const writeLog = async (actor, action, detail, type = 'info') => {
    await addDoc(collection(db, 'activity_logs'), {
      actor, action, detail, type,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      date: new Date().toLocaleDateString(),
      ts: Date.now()
    }).catch(() => {});
  };

  useEffect(() => {
    localStorage.removeItem('ssl_admin');
    getDocs(collection(db, 'admins')).then((s) => setHasAdmins(!s.empty)).catch(() => {});
    const u1 = onSnapshot(collection(db, 'street_lights'), (s) => {
      const list = s.docs.map((d) => ({ id: d.id, ...d.data() }));
      setLights(list);
      if (list.length) setSelLightId((prev) => prev || list[0].id);
    });
    const u2 = onSnapshot(collection(db, 'tech_roster'), (s) => {
      const list = s.docs.map((d) => ({ id: d.id, ...d.data() }));
      setTechs(list);
      if (list.length) setSelTechId((prev) => prev || list[0].techId);
    });
    const u3 = onSnapshot(collection(db, 'fault_tasks'), (s) => {
      const list = s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.assignedAt || 0) - (a.assignedAt || 0));
      setTasks(list);
    });
    const u4 = onSnapshot(collection(db, 'activity_logs'), (s) => {
      const list = s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.ts || 0) - (a.ts || 0));
      setLogs(list);
    });
    return () => { u1(); u2(); u3(); u4(); };
  }, []);

  useEffect(() => {
    if (!logged) return;
    return onSnapshot(doc(db, 'admins', logged.replace(/[^a-zA-Z0-9]/g, '_')), (d) => {
      if (d.exists()) setProfile((p) => ({ ...p, ...d.data() }));
    });
  }, [logged]);

  const registerFirstMasterAdmin = async (ev) => {
    ev.preventDefault();
    if (!email.trim() || !pass.trim()) return;
    const clean = email.trim().toLowerCase();
    const docId = clean.replace(/[^a-zA-Z0-9]/g, '_');
    await setDoc(doc(db, 'admins', docId), {
      admin: clean, name: clean.split('@')[0], password: pass.trim(),
      authorized: true, role: 'Primary Master Admin', zone: 'Nizamabad Region', lastLogin: new Date().toISOString()
    });
    sessionStorage.setItem('ssl_admin_session', clean);
    setHasAdmins(true);
    setLogged(clean);
    setAuthMsg('');
    await writeLog('Admin (' + clean + ')', 'Master Admin Created', 'Registered primary system administrator', 'auth');
  };

  const verifyAndLoginAdmin = async (accInput, passInput = '', isGoogle = false) => {
    const clean = accInput.trim().toLowerCase();
    const docId = clean.replace(/[^a-zA-Z0-9]/g, '_');
    const snap = await getDoc(doc(db, 'admins', docId));

    if (!snap.exists() || snap.data().authorized !== true) {
      if (isGoogle) await signOut(auth).catch(() => {});
      setAuthMsg('Access Denied: "' + clean + '" is not a registered Admin account.');
      await writeLog(clean, 'Blocked Admin Login', 'Unregistered account rejected at Admin gate', 'alert');
      return;
    }

    if (!isGoogle) {
      const savedPass = snap.data().password;
      if (!savedPass || savedPass !== passInput.trim()) {
        setAuthMsg('Invalid Password: Enter your exact registered Admin password.');
        await writeLog(clean, 'Failed Password Attempt', 'Wrong password entered for Admin account', 'alert');
        return;
      }
    }

    sessionStorage.setItem('ssl_admin_session', clean);
    setLogged(clean);
    setAuthMsg('');
    await updateDoc(doc(db, 'admins', docId), { lastLogin: new Date().toISOString() }).catch(() => {});
    await writeLog('Admin (' + clean + ')', 'Admin Login', 'Authenticated registered Admin session', 'auth');
  };

  const handleGoogle = async () => {
    try {
      const r = await signInWithPopup(auth, googleProvider);
      if (r.user && r.user.email) await verifyAndLoginAdmin(r.user.email, '', true);
    } catch (err) { setAuthMsg('Google Sign-In Error: ' + err.message); }
  };

  const authorizeNewAdmin = async (ev) => {
    ev.preventDefault();
    if (!newAdminEmail.trim() || !newAdminPass.trim()) return;
    const clean = newAdminEmail.trim().toLowerCase();
    await setDoc(doc(db, 'admins', clean.replace(/[^a-zA-Z0-9]/g, '_')), {
      admin: clean, name: clean.split('@')[0], password: newAdminPass.trim(),
      authorized: true, role: 'Street Light Admin', zone: 'Nizamabad Region'
    }, { merge: true });
    await writeLog('Admin (' + logged + ')', 'Authorized New Admin', 'Registered new Admin account: ' + clean, 'auth');
    setNewAdminEmail(''); setNewAdminPass(''); setProfileSaved('New Admin registered!');
    setTimeout(() => setProfileSaved(''), 3000);
  };

  const addManualLight = async (ev) => {
    ev.preventDefault();
    if (!lightNo.trim() || !st.trim()) return;
    const id = lightNo.trim().replace(/[^a-zA-Z0-9]/g, '');
    const no = lightNo.trim().startsWith('#') ? lightNo.trim() : '#' + lightNo.trim();
    await setDoc(doc(db, 'street_lights', id), { id, lightNo: no, loc: loc.trim() || 'Nizamabad', st: st.trim(), watts: Number(watts) || 150, on: true, fault: false, isEmergency: false, faultType: 'None' });
    await writeLog('Admin', 'Added Street Light', no + ' at ' + loc + ', ' + st + ' (' + watts + 'W)', 'light');
    setLightNo(''); setSt('');
  };

  const markLightFault = async (l) => {
    const nextFault = !l.fault;
    await updateDoc(doc(db, 'street_lights', l.id), { on: !nextFault, fault: nextFault, isEmergency: false, faultType: nextFault ? 'Manual Fault Reported' : 'None' });
await writeLog('Admin', nextFault ? 'Light Fault Flagged' : 'Light Restored ON', 'Light ' + l.lightNo + (nextFault ? ' marked as FAULT' : ' restored to ON'), nextFault ? 'alert' : 'done');
};
const addManualTech = async (ev) => {
ev.preventDefault();
if (!techId.trim() || !techName.trim() || !techPass.trim()) return;
const id = techId.trim().toUpperCase();
await setDoc(doc(db, 'tech_roster', id), { id, techId: id, name: techName.trim(), password: techPass.trim(), assignedLight: 'None' });
await writeLog('Admin', 'Registered Technician', id + ' — ' + techName.trim() + ' (Credentials Issued)', 'tech');
setSelTechId(id); setTechId(''); setTechName(''); setTechPass('');
};
const assignWorkToTech = async (ev) => {
ev.preventDefault();
if (!selTechId || !selLightId || !faultReason.trim()) return;
const t = techs.find((x) => x.techId === selTechId);
const l = lights.find((x) => x.id === selLightId);
if (!t || !l) return;
const now = Date.now();
await updateDoc(doc(db, 'tech_roster', t.techId), { assignedLight: l.lightNo });
await updateDoc(doc(db, 'street_lights', l.id), { on: false, fault: true, faultType: faultReason.trim() });
await setDoc(doc(db, 'fault_tasks', 't_' + l.id), {
lightId: l.id, light: l.lightNo, area: l.loc + ', ' + l.st,
issue: faultReason.trim(), status: 'Pending', techId: t.techId, techName: t.name,
assignedAt: now, assignedStamp: formatStamp(now), fix: ''
});
await writeLog('Admin', 'Assigned Fault Work', 'Light ' + l.lightNo + ' (' + faultReason.trim() + ') assigned to ' + t.techId + ' (' + t.name + ')', 'alert');
setFaultReason('');
};
const clearAllRecords = async () => {
for (const c of ['street_lights', 'tech_roster', 'fault_tasks', 'activity_logs']) {
const s = await getDocs(collection(db, c));
for (const d of s.docs) await deleteDoc(doc(db, c, d.id));
}
};
const downloadCsv = () => {
const rows = [['Light No', 'Area', 'Street', 'Watts', 'Status', 'Fault'], ...lights.map((l) => [l.lightNo, l.loc, l.st, (l.watts || 150) + 'W', l.fault ? 'FAULT' : l.on ? 'ON' : 'OFF', l.faultType || 'None'])];
const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv' })); a.download = 'street-light-report.csv'; a.click();
};
const workingLights = lights.filter((l) => l.on && !l.fault);
const faultLights = lights.filter((l) => l.fault);
const emergencyLights = lights.filter((l) => l.isEmergency || (l.fault && /sensor|surge|short|burnout|cut|critical/i.test(l.faultType || '')));
const completedRepairs = tasks.filter((t) => t.status === 'DONE').length;
const uptimePct = lights.length ? Math.round((workingLights.length / lights.length) * 100) : 100;
const totalWatts = workingLights.reduce((sum, l) => sum + (Number(l.watts) || 150), 0);
const totalKwh = ((totalWatts * 10) / 1000).toFixed(2);
const visibleLogs = logs.filter((lg) => (lg.ts || 0) >= logCutoff);
const card = { background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 20, marginBottom: 16, boxShadow: '0 8px 24px rgba(15, 23, 42, 0.05)' };
const btn = { background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)', color: '#fff', border: 'none', padding: '10px 16px', borderRadius: 10, cursor: 'pointer', fontSize: 13, fontWeight: 600, marginRight: 8, boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)' };
const inp = { width: '100%', padding: 11, border: '1px solid #cbd5e1', borderRadius: 10, marginBottom: 10, boxSizing: 'border-box', fontSize: 14, background: '#f8fafc' };
const badge = (bg, fg) => ({ display: 'inline-block', padding: '4px 11px', borderRadius: 999, fontSize: 11.5, fontWeight: 700, background: bg, color: fg });
if (!logged) {
return e('div', { style: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: 'radial-gradient(circle at top left, #1e3a8a 0%, #0f172a 55%, #020617 100%)', fontFamily: 'Inter, system-ui, sans-serif' } },
e('div', { style: { ...card, width: 430, padding: 40, borderRadius: 20, boxShadow: '0 24px 60px rgba(0,0,0,0.45)' } },
e('div', { style: { textAlign: 'center', marginBottom: 24 } },
BrandLogo(52),
e('h2', { style: { margin: '14px 0 4px 0', color: '#0f172a', fontSize: 24 } }, 'Smart Street Light — Admin'),
e('p', { style: { margin: 0, fontSize: 13, color: '#64748b' } },
e('span', null, hasAdmins ? 'Registered Admin Login ' : 'Master Admin Setup ',
e('button', { type: 'button', style: { background: 'none', border: 'none', color: '#2563eb', fontWeight: 700, cursor: 'pointer', textDecoration: 'underline', padding: 0 }, onClick: () => { setAuthMsg(''); setHasAdmins(!hasAdmins); } }, hasAdmins ? '(Register Master Admin)' : '(Back to Login)')
)
)
),
e('form', { onSubmit: hasAdmins ? (ev) => { ev.preventDefault(); if (email && pass) verifyAndLoginAdmin(email, pass, false); } : registerFirstMasterAdmin },
e('input', { style: inp, required: true, placeholder: 'Registered Admin Email', value: email, onChange: (ev) => setEmail(ev.target.value) }),
e('input', { style: inp, required: true, type: 'password', placeholder: 'Admin Password', value: pass, onChange: (ev) => setPass(ev.target.value) }),
authMsg ? e('p', { style: { color: '#dc2626', fontSize: 13, fontWeight: 600, marginTop: 0 } }, authMsg) : null,
e('button', { type: 'submit', style: { ...btn, width: '100%', marginRight: 0, marginBottom: 12, padding: 12 } }, hasAdmins ? 'Verify & Login to Dashboard' : 'Create Master Admin Account')
),
hasAdmins ? e('button', { type: 'button', style: { width: '100%', padding: 11, background: '#fff', border: '1px solid #cbd5e1', borderRadius: 10, cursor: 'pointer', fontWeight: 600, color: '#334155' }, onClick: handleGoogle }, 'G  Sign in with Registered Admin Google') : null
)
);
}
const sideBtn = (active) => ({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', textAlign: 'left', padding: '12px 14px', marginBottom: 8, borderRadius: 10, border: active ? '1px solid rgba(96,165,250,0.4)' : '1px solid transparent', cursor: 'pointer', fontSize: 13.5, fontWeight: 600, background: active ? 'linear-gradient(135deg, #2563eb, #1d4ed8)' : 'rgba(255,255,255,0.04)', color: active ? '#fff' : '#cbd5e1' });
const zoneMap = {};
lights.forEach((l) => {
const key = (l.st || l.loc || 'Area').trim();
if (!zoneMap[key]) zoneMap[key] = 0;
if (l.on && !l.fault) zoneMap[key] += 1;
});
const zones = Object.keys(zoneMap).length ? Object.entries(zoneMap).map(([n, v]) => ({ n, v })) : [{ n: 'No Areas', v: 0 }];
return e('div', { style: { display: 'flex', minHeight: '100vh', background: '#f1f5f9', fontFamily: 'Inter, system-ui, sans-serif' } },
e('div', { style: { width: 265, background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)', color: '#fff', padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' } },
e('div', null,
e('div', { style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24, paddingBottom: 18, borderBottom: '1px solid rgba(255,255,255,0.1)' } },
BrandLogo(40),
e('div', null,
e('h3', { style: { margin: 0, fontSize: 17, lineHeight: 1.2 } }, 'Smart Street Light'),
e('p', { style: { fontSize: 11.5, color: '#94a3b8', margin: '3px 0 0 0', wordBreak: 'break-all' } }, logged)
)
),
e('button', { type: 'button', style: sideBtn(sideTab === 'dash'), onClick: () => setSideTab('dash') }, e('span', { style: { display: 'flex', alignItems: 'center', gap: 10 } }, NavIcon('dash'), 'Admin Dashboard')),
e('button', { type: 'button', style: sideBtn(sideTab === 'lights'), onClick: () => setSideTab('lights') }, e('span', { style: { display: 'flex', alignItems: 'center', gap: 10 } }, NavIcon('lights'), 'Manage Street Lights'), e('span', { style: badge('rgba(255,255,255,0.14)', '#fff') }, lights.length)),
e('button', { type: 'button', style: sideBtn(sideTab === 'techs'), onClick: () => setSideTab('techs') }, e('span', { style: { display: 'flex', alignItems: 'center', gap: 10 } }, NavIcon('techs'), 'Manage Technicians'), e('span', { style: badge('rgba(255,255,255,0.14)', '#fff') }, techs.length)),
e('button', { type: 'button', style: sideBtn(sideTab === 'logs'), onClick: () => setSideTab('logs') }, e('span', { style: { display: 'flex', alignItems: 'center', gap: 10 } }, NavIcon('logs'), 'Activity Logs'), e('span', { style: badge('rgba(255,255,255,0.14)', '#fff') }, visibleLogs.length)),
e('button', { type: 'button', style: sideBtn(sideTab === 'alerts'), onClick: () => setSideTab('alerts') }, e('span', { style: { display: 'flex', alignItems: 'center', gap: 10 } }, NavIcon('alerts'), 'Emergency Alerts'), e('span', { style: badge(emergencyLights.length ? '#dc2626' : 'rgba(255,255,255,0.14)', '#fff') }, emergencyLights.length)),
e('button', { type: 'button', style: sideBtn(sideTab === 'notif'), onClick: () => setSideTab('notif') }, e('span', { style: { display: 'flex', alignItems: 'center', gap: 10 } }, NavIcon('notif'), 'Notifications'), e('span', { style: badge('rgba(255,255,255,0.14)', '#fff') }, tasks.length)),
e('button', { type: 'button', style: sideBtn(sideTab === 'reports'), onClick: () => setSideTab('reports') }, e('span', { style: { display: 'flex', alignItems: 'center', gap: 10 } }, NavIcon('reports'), 'Reports')),
e('button', { type: 'button', style: sideBtn(sideTab === 'dim'), onClick: () => setSideTab('dim') }, e('span', { style: { display: 'flex', alignItems: 'center', gap: 10 } }, NavIcon('lights'), 'Auto Dimming & Energy')), e('button', { type: 'button', style: sideBtn(sideTab === 'profile'), onClick: () => setSideTab('profile') }, e('span', { style: { display: 'flex', alignItems: 'center', gap: 10 } }, NavIcon('profile'), 'Profile & Admin Access'))
),
e('button', { type: 'button', style: { ...btn, background: 'linear-gradient(135deg, #ef4444, #dc2626)', width: '100%', marginRight: 0, boxShadow: 'none' }, onClick: async () => { await writeLog('Admin (' + logged + ')', 'Admin Logout', 'Signed out of Admin Portal', 'auth'); await signOut(auth).catch(() => {}); sessionStorage.removeItem('ssl_admin_session'); setLogged(''); } }, 'Logout')
),
e('div', { style: { flex: 1, padding: 24 } },
sideTab === 'dash' ? e('div', null,
e('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 14 } },
e('div', { style: { ...card, background: 'linear-gradient(135deg, #0f172a, #1e293b)', color: '#fff' } }, e('div', { style: { fontSize: 11.5, color: '#94a3b8', fontWeight: 700 } }, 'TOTAL LIGHTS'), e('h2', { style: { margin: '8px 0 0 0', fontSize: 30 } }, lights.length)),
e('div', { style: { ...card, borderTop: '4px solid #16a34a' } }, e('div', { style: { fontSize: 11.5, color: '#64748b', fontWeight: 700 } }, 'WORKING (ON)'), e('h2', { style: { margin: '8px 0 0 0', fontSize: 30, color: '#16a34a' } }, workingLights.length)),
e('div', { style: { ...card, borderTop: '4px solid #dc2626' } }, e('div', { style: { fontSize: 11.5, color: '#64748b', fontWeight: 700 } }, 'FAULT LIGHTS'), e('h2', { style: { margin: '8px 0 0 0', fontSize: 30, color: '#dc2626' } }, faultLights.length)),
e('div', { style: { ...card, borderTop: '4px solid #7c3aed' } }, e('div', { style: { fontSize: 11.5, color: '#64748b', fontWeight: 700 } }, 'TECHNICIANS'), e('h2', { style: { margin: '8px 0 0 0', fontSize: 30, color: '#7c3aed' } }, techs.length)),
e('div', { style: { ...card, borderTop: '4px solid #2563eb' } }, e('div', { style: { fontSize: 11.5, color: '#64748b', fontWeight: 700 } }, 'ENERGY USAGE'), e('h2', { style: { margin: '8px 0 0 0', fontSize: 27, color: '#2563eb' } }, totalKwh + ' kWh'))
),
e('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1.3fr 1.3fr', gap: 16 } },
e('div', { style: { ...card, textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' } },
e('h4', { style: { margin: '0 0 12px 0', color: '#0f172a' } }, 'Street Light Uptime Health'),
e('div', { style: { width: 120, height: 120, borderRadius: '50%', background: 'conic-gradient(#16a34a ' + (uptimePct * 3.6) + 'deg, #e2e8f0 0deg)', display: 'flex', justifyContent: 'center', alignItems: 'center' } },
e('div', { style: { width: 90, height: 90, borderRadius: '50%', background: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' } },
e('strong', { style: { fontSize: 21, color: '#0f172a' } }, uptimePct + '%'),
e('span', { style: { fontSize: 10.5, color: '#64748b', fontWeight: 700 } }, 'ACTIVE')
)
),
e('div', { style: { marginTop: 10, fontSize: 12, color: '#64748b' } }, 'Repairs Closed: ', e('strong', { style: { color: '#16a34a' } }, completedRepairs))
),
e('div', { style: card }, e('h4', { style: { marginTop: 0, color: '#0f172a' } }, 'Street-Wise Lights ON (Bar Graph)'),
e('div', { style: { display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', height: 120, borderBottom: '1px solid #cbd5e1', paddingBottom: 4 } }, zones.map((z, i) => e('div', { key: i, style: { textAlign: 'center' } }, e('div', { style: { fontSize: 12, fontWeight: 700 } }, z.v), e('div', { style: { width: 28, height: Math.max(8, z.v * 26), background: 'linear-gradient(180deg, #3b82f6, #1d4ed8)', borderRadius: '6px 6px 0 0', margin: '4px auto 0' } })))),
e('div', { style: { display: 'flex', justifyContent: 'space-around', fontSize: 11, marginTop: 8, color: '#475569', fontWeight: 600 } }, zones.map((z, i) => e('span', { key: i }, z.n)))
),
e('div', { style: card }, e('h4', { style: { marginTop: 0, color: '#0f172a' } }, 'Individual Light Power Load (kWh)'),
e('div', { style: { display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', height: 120, borderBottom: '1px solid #cbd5e1', paddingBottom: 4 } }, lights.map((l) => {
const kwh = (l.on && !l.fault) ? (((Number(l.watts) || 150) * 10) / 1000) : 0;
return e('div', { key: l.id, style: { textAlign: 'center' } },
e('div', { style: { fontSize: 11.5, color: kwh > 0 ? '#f59e0b' : '#dc2626', fontWeight: 700 } }, kwh.toFixed(1)),
e('div', { style: { width: 11, height: 11, borderRadius: '50%', background: kwh > 0 ? '#f59e0b' : '#dc2626', border: '2px solid #fef3c7', margin: '2px auto 0' } }),
e('div', { style: { width: 3, height: Math.max(8, kwh * 28), background: kwh > 0 ? 'linear-gradient(180deg, #fbbf24, #fef3c7)' : '#fecaca', margin: '0 auto' } })
);
})),
e('div', { style: { display: 'flex', justifyContent: 'space-around', fontSize: 11.5, marginTop: 8, color: '#475569', fontWeight: 600 } }, lights.map((l) => e('span', { key: l.id }, l.lightNo)))
)
),
e('div', { style: card }, e('h4', { style: { marginTop: 0, color: '#0f172a' } }, 'Technician Info & Assigned Work (Live Table)'),
techs.length === 0 ? e('p', { style: { color: '#64748b' } }, 'No technicians registered yet. Go to "Manage Technicians" to add one.') :
e('table', { style: { width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 14 } },
e('thead', null, e('tr', { style: { borderBottom: '2px solid #e2e8f0', background: '#f8fafc', color: '#475569', fontSize: 12 } },
e('th', { style: { padding: 11 } }, 'TECH ID'), e('th', { style: { padding: 11 } }, 'NAME'), e('th', { style: { padding: 11 } }, 'ASSIGNED WORK'), e('th', { style: { padding: 11 } }, 'REPAIR STATUS')
)),
e('tbody', null, techs.map((t) => {
const task = tasks.find((tk) => tk.techId === t.techId || tk.light === t.assignedLight);
return e('tr', { key: t.id, style: { borderBottom: '1px solid #f1f5f9' } },
e('td', { style: { padding: 11, fontWeight: 700, color: '#0f172a' } }, t.techId),
e('td', { style: { padding: 11 } }, t.name),
e('td', { style: { padding: 11, color: '#2563eb', fontWeight: 600 } }, t.assignedLight || 'Unassigned'),
e('td', { style: { padding: 11 } }, task ? (task.status === 'DONE' ? e('span', { style: badge('#dcfce7', '#15803d') }, 'DONE — ' + task.fix) : e('span', { style: badge('#fef3c7', '#b45309') }, 'Pending (' + task.issue + ')')) : e('span', { style: badge('#f1f5f9', '#475569') }, 'Available'))
);
}))
)
),
e('div', { style: card }, e('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 } }, e('h4', { style: { margin: 0 } }, 'Recent Street Light & Maintenance Logs'), e('button', { type: 'button', style: { ...btn, padding: '6px 12px', fontSize: 12, marginRight: 0 }, onClick: () => setSideTab('logs') }, 'View All Logs')),
logs.slice(0, 5).map((lg) => e('div', { key: lg.id, style: { display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13 } },
e('span', null, e('strong', { style: { color: '#0f172a' } }, '[' + lg.actor + '] '), e('strong', { style: { color: '#2563eb' } }, lg.action + ': '), lg.detail),
e('span', { style: { color: '#64748b', fontSize: 12 } }, (lg.date ? lg.date + ' ' : '') + lg.time)
))
)
) : null,
sideTab === 'lights' ? e('div', null,
e('div', { style: card }, e('h4', { style: { marginTop: 0 } }, 'Add Street Light Manually'),
e('form', { onSubmit: addManualLight, style: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr auto', gap: 10, alignItems: 'center' } },
e('input', { style: { ...inp, marginBottom: 0 }, required: true, placeholder: 'Light No (#90)', value: lightNo, onChange: (ev) => setLightNo(ev.target.value) }),
e('input', { style: { ...inp, marginBottom: 0 }, required: true, placeholder: 'Area', value: loc, onChange: (ev) => setLoc(ev.target.value) }),
e('input', { style: { ...inp, marginBottom: 0 }, required: true, placeholder: 'Street', value: st, onChange: (ev) => setSt(ev.target.value) }),
e('input', { style: { ...inp, marginBottom: 0 }, required: true, type: 'number', placeholder: 'Watts', value: watts, onChange: (ev) => setWatts(ev.target.value) }),
e('button', { type: 'submit', style: { ...btn, marginRight: 0, padding: '10px 16px' } }, '+ Add Light')
)
),
e('div', { style: card }, e('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 } },
  e('h4', { style: { margin: 0 } }, 'Street Light Control (' + totalWatts + ' W Active = ' + totalKwh + ' kWh)'),
  e('div', null,
    e('button', { type: 'button', style: { ...btn, background: '#16a34a', padding: '6px 12px', fontSize: 12, boxShadow: 'none' }, onClick: async () => { for (const l of lights) { if (!l.fault) await updateDoc(doc(db, 'street_lights', l.id), { on: true }); } await writeLog('Admin (' + logged + ')', 'Master Override ON', 'Switched all healthy street lights ON', 'light'); } }, 'All Lights ON'),
    e('button', { type: 'button', style: { ...btn, background: '#475569', padding: '6px 12px', marginRight: 0, fontSize: 12, boxShadow: 'none' }, onClick: async () => { for (const l of lights) { if (!l.fault) await updateDoc(doc(db, 'street_lights', l.id), { on: false }); } await writeLog('Admin (' + logged + ')', 'Master Override OFF', 'Switched all healthy street lights OFF', 'light'); } }, 'All Lights OFF')
  )
),
lights.map((l) => e('div', { key: l.id, style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '11px 0', borderBottom: '1px solid #f1f5f9', flexWrap: 'wrap', gap: 8 } },
e('div', null,
e('div', null, e('strong', null, l.lightNo), ' — ' + l.loc + ', ' + l.st + ' (' + (l.watts || 150) + 'W)' + (l.fault ? ' [Fault: ' + (l.faultType || 'Needs Repair') + ']' : '')),
e('div', { style: { fontSize: 12, marginTop: 4, fontFamily: 'monospace', color: l.fault ? '#dc2626' : '#0284c7', fontWeight: 600 } }, l.fault ? 'IoT Sensor Telemetry: 0V | 0.00A | LDR: No Light Detected | Load: 0.00 kWh' : 'IoT Sensor Telemetry: 230V | ' + ((Number(l.watts) || 150) / 230).toFixed(2) + 'A | LDR: Active & Glowing | Load: ' + (((Number(l.watts) || 150) * 10) / 1000).toFixed(2) + ' kWh')
),
e('div', null,
e('span', { style: { marginRight: 12, ...badge(l.fault ? '#fee2e2' : l.on ? '#dcfce7' : '#f1f5f9', l.fault ? '#b91c1c' : l.on ? '#15803d' : '#475569') } }, l.fault ? 'FAULT' : l.on ? 'ON' : 'OFF'),
e('button', { type: 'button', style: { ...btn, background: l.fault ? '#16a34a' : '#d97706', padding: '5px 12px', boxShadow: 'none' }, onClick: () => markLightFault(l) }, l.fault ? 'Restore ON' : 'Fault'),
e('button', { type: 'button', style: { ...btn, background: '#dc2626', padding: '5px 12px', marginRight: 0, boxShadow: 'none' }, onClick: async () => { await deleteDoc(doc(db, 'street_lights', l.id)); await writeLog('Admin', 'Deleted Light', 'Removed ' + l.lightNo, 'alert'); } }, 'Delete')
)
))
)
) : null,
sideTab === 'techs' ? e('div', null,
e('div', { style: card },
e('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 } },
e('h4', { style: { margin: 0 } }, '1. New Workers Registration (Issue Tech ID & Password)'),
e('button', { type: 'button', style: { ...btn, background: '#dc2626', padding: '6px 12px', marginRight: 0, fontSize: 12, boxShadow: 'none' }, onClick: clearAllRecords }, 'Clear All Data to 0')
),
e('form', { onSubmit: addManualTech, style: { display: 'grid', gridTemplateColumns: '1fr 1.4fr 1.2fr auto', gap: 10, alignItems: 'center' } },
e('input', { style: { ...inp, marginBottom: 0 }, required: true, placeholder: 'Tech ID (TC001)', value: techId, onChange: (ev) => setTechId(ev.target.value) }),
e('input', { style: { ...inp, marginBottom: 0 }, required: true, placeholder: 'Tech Name', value: techName, onChange: (ev) => setTechName(ev.target.value) }),
e('input', { style: { ...inp, marginBottom: 0 }, required: true, placeholder: 'Set Password', value: techPass, onChange: (ev) => setTechPass(ev.target.value) }),
e('button', { type: 'submit', style: { ...btn, background: '#16a34a', marginRight: 0, padding: '10px 16px', boxShadow: 'none' } }, '+ Add Tech')
)
),
e('div', { style: card }, e('h4', { style: { marginTop: 0 } }, '1B. Registered Workers Directory (' + techs.length + ')'),
techs.map((t) => e('div', { key: t.id, style: { display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid #f1f5f9' } },
e('span', null, e('strong', null, t.techId), ' - ' + t.name),
e('button', { type: 'button', style: { ...btn, background: '#dc2626', padding: '4px 10px', marginRight: 0, boxShadow: 'none' }, onClick: async () => { await deleteDoc(doc(db, 'tech_roster', t.id)); await writeLog('Admin', 'Removed Technician', t.techId + ' - ' + t.name, 'alert'); } }, 'Remove')
))
),
e('div', { style: card }, e('h4', { style: { marginTop: 0 } }, '2. Assigned Works - Assign Light to Worker'),
e('form', { onSubmit: assignWorkToTech, style: { display: 'grid', gridTemplateColumns: '1fr 1fr 1.5fr auto', gap: 10, alignItems: 'center' } },
e('select', { style: { ...inp, marginBottom: 0 }, required: true, value: selTechId, onChange: (ev) => setSelTechId(ev.target.value) }, e('option', { value: '' }, '-- Select Tech --'), techs.map((t) => e('option', { key: t.id, value: t.techId }, t.techId + ' - ' + t.name))),
e('select', { style: { ...inp, marginBottom: 0 }, required: true, value: selLightId, onChange: (ev) => setSelLightId(ev.target.value) }, e('option', { value: '' }, '-- Select Light --'), lights.map((l) => e('option', { key: l.id, value: l.id }, l.lightNo + ' (' + l.st + ')'))),
e('input', { style: { ...inp, marginBottom: 0 }, required: true, placeholder: 'Fault Description', value: faultReason, onChange: (ev) => setFaultReason(ev.target.value) }),
e('button', { type: 'submit', style: { ...btn, background: '#16a34a', marginRight: 0, padding: '10px 16px', boxShadow: 'none' } }, 'Assign & Notify')
)
),
e('div', { style: card }, e('h4', { style: { marginTop: 0 } }, '2B. Active Assigned Works (' + tasks.length + ')'),
tasks.length === 0 ? e('p', { style: { color: '#64748b' } }, 'No work assigned yet.') :
tasks.map((tk) => e('div', { key: tk.id, style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 0', borderBottom: '1px solid #f1f5f9' } },
e('span', null, e('strong', null, tk.techId + ' (' + (tk.techName || 'Tech') + ')'), ' -> Pole ' + tk.light + ' (' + tk.area + ') - ' + tk.issue),
e('span', { style: badge(tk.status === 'DONE' ? '#dcfce7' : '#fef3c7', tk.status === 'DONE' ? '#15803d' : '#b45309') }, tk.status === 'DONE' ? 'DONE - ' + tk.fix : 'Pending')
))
)
) : null,
sideTab === 'logs' ? e('div', { style: card },
e('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 } },
e('h3', { style: { margin: 0 } }, 'Smart Street Light — Street Light & Maintenance Logs (' + visibleLogs.length + ')'),
e('div', null,
e('button', { type: 'button', style: { ...btn, background: '#0f172a' }, onClick: () => window.print() }, 'Print Logs'),
e('button', { type: 'button', style: { ...btn, background: '#2563eb', marginRight: 0 }, onClick: () => setLogCutoff(Date.now()) }, 'Refresh')
)
),
visibleLogs.length === 0 ? e('p', { style: { color: '#64748b' } }, 'No new activity logs since last refresh (historical logs remain saved in Firestore).') :
e('table', { style: { width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13.5 } },
e('thead', null, e('tr', { style: { borderBottom: '2px solid #e2e8f0', background: '#f8fafc', color: '#475569', fontSize: 12 } },
e('th', { style: { padding: 10 } }, 'DATE & TIME'), e('th', { style: { padding: 10 } }, 'ACTOR'), e('th', { style: { padding: 10 } }, 'ACTION'), e('th', { style: { padding: 10 } }, 'DETAILS')
)),
e('tbody', null, visibleLogs.map((lg) => e('tr', { key: lg.id, style: { borderBottom: '1px solid #f1f5f9' } },
e('td', { style: { padding: 10, color: '#64748b', whiteSpace: 'nowrap' } }, (lg.date ? lg.date + ' • ' : '') + lg.time),
e('td', { style: { padding: 10, fontWeight: 600 } }, lg.actor),
e('td', { style: { padding: 10 } }, e('span', { style: badge(lg.type === 'alert' ? '#fee2e2' : lg.type === 'done' ? '#dcfce7' : '#dbeafe', lg.type === 'alert' ? '#b91c1c' : lg.type === 'done' ? '#15803d' : '#1d4ed8') }, lg.action)),
e('td', { style: { padding: 10 } }, lg.detail)
)))
)
) : null,
sideTab === 'alerts' ? e('div', null,
e('div', { style: card },
e('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 } },
e('div', null,
e('h3', { style: { margin: 0, color: '#dc2626' } }, 'Automatic Sensor Emergency Alerts (' + emergencyLights.length + ')'),
e('div', { style: { fontSize: 12.5, color: '#64748b', marginTop: 3 } }, 'Triggered automatically by IoT current/LDR sensors on worst-case faults (Short Circuit, Voltage Surge, Sensor Burnout)')
),
lights.length > 0 ? e('button', { type: 'button', style: { ...btn, background: '#dc2626', marginRight: 0, boxShadow: 'none' }, onClick: async () => { const target = lights.find((x) => !x.isEmergency) || lights[0]; const issues = ['Critical Sensor Burnout (ACS712 0A Draw)', 'Worst-Case Voltage Surge (>265V)', 'Short Circuit / Cable Cut Detected']; const pick = issues[Math.floor(Math.random() * issues.length)]; await updateDoc(doc(db, 'street_lights', target.id), { on: false, fault: true, isEmergency: true, faultType: pick, detectedAt: formatStamp(Date.now()) }); await writeLog('IoT Sensor Node', 'AUTOMATIC EMERGENCY', 'Pole ' + target.lightNo + ' (' + target.st + ') triggered: ' + pick, 'alert'); } }, 'Simulate Critical Sensor Failure') : null
),
emergencyLights.length === 0 ? e('p', { style: { color: '#16a34a', fontWeight: 600 } }, 'All LDR & Current Sensors Normal - Zero Critical Emergencies.') :
emergencyLights.map((f) => e('div', { key: f.id, style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 14, marginBottom: 10, borderRadius: 10, borderLeft: '5px solid #dc2626', background: '#fef2f2', flexWrap: 'wrap', gap: 8 } },
e('div', null,
e('strong', { style: { color: '#991b1b', fontSize: 15 } }, 'SENSOR EMERGENCY: Pole ' + f.lightNo + ' - ' + f.loc + ', ' + f.st),
e('div', { style: { fontSize: 13, color: '#7f1d1d', marginTop: 3 } }, 'Auto-Detected Condition: ' + f.faultType + (f.detectedAt ? ' (' + f.detectedAt + ')' : ''))
),
e('button', { type: 'button', style: { ...btn, background: '#0f172a', padding: '7px 12px', marginRight: 0, boxShadow: 'none' }, onClick: () => { setSelLightId(f.id); setFaultReason(f.faultType); setSideTab('techs'); } }, 'Dispatch Emergency Crew')
))
)
) : null,
sideTab === 'notif' ? e('div', { style: card }, e('h3', { style: { marginTop: 0 } }, 'Notifications & Technician Updates'),
tasks.length === 0 ? e('p', { style: { color: '#64748b' } }, 'No notifications yet.') : null,
tasks.map((t) => e('div', { key: t.id, style: { padding: 14, marginBottom: 10, borderRadius: 10, borderLeft: '4px solid ' + (t.status === 'DONE' ? '#16a34a' : '#dc2626'), background: t.status === 'DONE' ? '#f0fdf4' : '#fef2f2' } },
e('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 } },
e('strong', null, t.status === 'DONE' ? 'Repair Completed: Light ' + t.light + ' by ' + (t.techId || 'Tech') : 'Fault Assigned: Light ' + t.light + ' (' + t.area + ')'),
e('span', { style: { fontSize: 12, color: '#64748b', fontWeight: 600 } }, t.status === 'DONE' ? (t.completedStamp || formatStamp(t.completedAt || t.assignedAt)) : (t.assignedStamp || formatStamp(t.assignedAt)))
),
e('div', { style: { fontSize: 13, color: '#475569', marginTop: 6 } }, t.status === 'DONE' ? 'Fix: ' + t.fix : 'Issue: ' + t.issue + ' - Assigned to ' + (t.techId || '') + ' (' + (t.techName || '') + ')')
))
) : null,
sideTab === 'reports' ? e('div', { style: card },
e('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 } },
e('h3', { style: { margin: 0 } }, 'System Reports'),
e('div', null, e('button', { type: 'button', style: btn, onClick: downloadCsv }, 'Export CSV Report'), e('button', { type: 'button', style: { ...btn, background: '#0f172a', marginRight: 0 }, onClick: () => window.print() }, 'Print / Save PDF'))
),
e('p', { style: { fontSize: 14, color: '#475569' } }, 'Total: ' + lights.length + ' | Working: ' + workingLights.length + ' | Faulty: ' + faultLights.length + ' | Completed: ' + completedRepairs + ' | Energy: ' + totalKwh + ' kWh'),
lights.map((l) => e('div', { key: l.id, style: { display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9', fontSize: 14 } },
e('span', null, l.lightNo + ' (' + l.loc + ', ' + l.st + ' - ' + (l.watts || 150) + 'W)'),
e('span', null, l.fault ? 'FAULT: ' + (l.faultType || 'Needs Repair') : 'Operational (' + (l.on ? 'ON' : 'OFF') + ')')
))
) : null,
sideTab === 'dim' ? e('div', { style: card },
  e('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 } },
    e('div', null,
      e('h3', { style: { margin: 0 } }, 'Admin Night Dimming & Energy Saver Control'),
      e('div', { style: { fontSize: 12.5, color: '#64748b', marginTop: 3 } }, 'Synced with Field Technician LDR Schedule — Active Peak Load: ' + totalWatts + ' W (' + totalKwh + ' kWh)')
    ),
    e('button', { type: 'button', style: { ...btn, background: '#16a34a', marginRight: 0 }, onClick: async () => { await writeLog('Admin (' + logged + ')', 'Eco-Dimming Synced', 'Broadcasted 60% midnight PWM dimming schedule to ' + workingLights.length + ' active poles', 'light'); setProfileSaved('Eco-Dimming Schedule Synced!'); setTimeout(() => setProfileSaved(''), 3000); } }, profileSaved === 'Eco-Dimming Schedule Synced!' ? 'Schedule Active!' : 'Sync Eco-Dimming to Poles')
  ),
  [
    { slot: '06:00 PM - 11:00 PM', mode: 'Peak Traffic Full Illumination (100%)', load: totalWatts + ' W', saved: '0 W', bg: '#dcfce7', fg: '#15803d' },
    { slot: '11:00 PM - 04:00 AM', mode: 'Midnight Eco-Dimming Mode (60%)', load: Math.round(totalWatts * 0.6) + ' W', saved: Math.round(totalWatts * 0.4) + ' W Saved', bg: '#dbeafe', fg: '#1d4ed8' },
    { slot: '04:00 AM - 06:00 AM', mode: 'Morning Commute Full Boost (100%)', load: totalWatts + ' W', saved: '0 W', bg: '#fef3c7', fg: '#b45309' },
    { slot: '06:00 AM - 06:00 PM', mode: 'Daylight LDR Sensor Auto-Cutoff (0%)', load: '0 W', saved: totalWatts + ' W Saved', bg: '#f1f5f9', fg: '#475569' }
  ].map((row, idx) => e('div', { key: idx, style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '13px 10px', borderBottom: '1px solid #f1f5f9', flexWrap: 'wrap', gap: 8 } },
    e('div', null, e('strong', null, row.slot), e('div', { style: { fontSize: 12.5, color: '#64748b' } }, row.mode)),
    e('div', null, e('span', { style: { marginRight: 8, ...badge(row.bg, row.fg) } }, 'Load: ' + row.load), e('span', { style: badge('#f0fdf4', '#16a34a') }, row.saved))
  )),
  e('div', { style: { marginTop: 18, paddingTop: 14, borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 } },
    e('div', null, e('strong', null, 'Field Spare Parts Inventory (LED Drivers, LDR Sensors, MCBs)'), e('div', { style: { fontSize: 12.5, color: '#64748b' } }, 'Approve technician warehouse restock for active field crews')),
    e('button', { type: 'button', style: { ...btn, background: '#0f172a', marginRight: 0 }, onClick: async () => { await writeLog('Admin (' + logged + ')', 'Spare Parts Approved', 'Approved restock of LED Drivers, LDR Sensors & 16A MCBs for field technicians', 'tech'); setProfileSaved('Spare Parts Restock Approved!'); setTimeout(() => setProfileSaved(''), 3000); } }, profileSaved === 'Spare Parts Restock Approved!' ? 'Restock Approved!' : 'Approve Spare Parts Restock')
  )
) : null,
sideTab === 'profile' ? e('div', null,
e('div', { style: { ...card, maxWidth: 540 } },
e('h3', { style: { marginTop: 0 } }, 'Admin Profile Info'),
e('input', { style: { ...inp, background: '#f1f5f9' }, disabled: true, value: logged }),
e('input', { style: inp, placeholder: 'Full Name', value: profile.name, onChange: (ev) => setProfile({ ...profile, name: ev.target.value }) }),
e('input', { style: inp, placeholder: 'Role', value: profile.role, onChange: (ev) => setProfile({ ...profile, role: ev.target.value }) }),
e('input', { style: inp, placeholder: 'Region', value: profile.zone, onChange: (ev) => setProfile({ ...profile, zone: ev.target.value }) }),
e('input', { style: inp, placeholder: 'Phone', value: profile.phone, onChange: (ev) => setProfile({ ...profile, phone: ev.target.value }) }),
e('button', { type: 'button', style: btn, onClick: async () => { await setDoc(doc(db, 'admins', logged.replace(/[^a-zA-Z0-9]/g, '_')), profile, { merge: true }); await writeLog('Admin', 'Updated Profile', 'Updated admin profile details', 'info'); setProfileSaved('Saved!'); setTimeout(() => setProfileSaved(''), 3000); } }, 'Save Profile'),
profileSaved ? e('span', { style: { color: '#16a34a', fontWeight: 600, fontSize: 13 } }, profileSaved) : null
),
e('div', { style: { ...card, maxWidth: 540 } },
e('h4', { style: { marginTop: 0 } }, 'Authorize Additional Admin Account'),
e('form', { onSubmit: authorizeNewAdmin },
e('input', { style: inp, required: true, type: 'email', placeholder: 'New Admin Email', value: newAdminEmail, onChange: (ev) => setNewAdminEmail(ev.target.value) }),
e('input', { style: inp, required: true, placeholder: 'Set Admin Password', value: newAdminPass, onChange: (ev) => setNewAdminPass(ev.target.value) }),
e('button', { type: 'submit', style: { ...btn, background: '#16a34a', marginRight: 0 } }, '+ Authorize Admin')
)
)
) : null
)
);
}

