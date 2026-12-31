import React, { useState, useEffect } from 'react';
import './App.css';
import { db, auth, googleProvider } from './firebase';
import { signInWithPopup, signOut } from 'firebase/auth';
import { collection, doc, setDoc, updateDoc, deleteDoc, getDocs, onSnapshot } from 'firebase/firestore';

export default function App() {
  const [logged, setLogged] = useState(() => localStorage.getItem('ssl_admin') || '');
  const [authMode, setAuthMode] = useState('login');
  const [sideTab, setSideTab] = useState('dash');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');

  const [lights, setLights] = useState([]);
  const [techs, setTechs] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [profile, setProfile] = useState({ name: 'Admin', role: 'Municipal Grid Admin', zone: 'Nizamabad Region', phone: '' });
  const [profileSaved, setProfileSaved] = useState('');

  const [lightNo, setLightNo] = useState('');
  const [loc, setLoc] = useState('Nizamabad');
  const [st, setSt] = useState('');
  const [watts, setWatts] = useState('150');
  const [techId, setTechId] = useState('');
  const [techName, setTechName] = useState('');
  const [selTechId, setSelTechId] = useState('');
  const [selLightId, setSelLightId] = useState('');
  const [faultReason, setFaultReason] = useState('');
  const [statusMsg, setStatusMsg] = useState('Connected — Manual Entry Mode');

  useEffect(() => {
    const u1 = onSnapshot(collection(db, 'street_lights'), (s) => { const list = s.docs.map((d) => ({ id: d.id, ...d.data() })); setLights(list); if (list.length) setSelLightId((prev) => prev || list[0].id); });
    const u2 = onSnapshot(collection(db, 'tech_roster'), (s) => { const list = s.docs.map((d) => ({ id: d.id, ...d.data() })); setTechs(list); if (list.length) setSelTechId((prev) => prev || list[0].techId); });
    const u3 = onSnapshot(collection(db, 'fault_tasks'), (s) => setTasks(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    return () => { u1(); u2(); u3(); };
  }, []);

  useEffect(() => {
    if (!logged) return;
    return onSnapshot(doc(db, 'admins', logged.replace(/[^a-zA-Z0-9]/g, '_')), (d) => { if (d.exists()) setProfile((p) => ({ ...p, ...d.data() })); });
  }, [logged]);

  const saveAdmin = async (acc, fullName) => { localStorage.setItem('ssl_admin', acc); setLogged(acc); await setDoc(doc(db, 'admins', acc.replace(/[^a-zA-Z0-9]/g, '_')), { admin: acc, name: fullName || acc.split('@')[0], role: 'Municipal Grid Admin', zone: 'Nizamabad Region', lastLogin: new Date().toISOString() }, { merge: true }).catch(() => { }); };
  const handleGoogle = async () => { try { const r = await signInWithPopup(auth, googleProvider); if (r.user?.email) await saveAdmin(r.user.email, r.user.displayName); } catch (e) { setStatusMsg('Google Error: ' + e.message); } };

  const addManualLight = async (ev) => { ev.preventDefault(); if (!lightNo.trim() || !st.trim()) return; const id = lightNo.trim().replace(/[^a-zA-Z0-9]/g, ''); const no = lightNo.trim().startsWith('#') ? lightNo.trim() : '#' + lightNo.trim(); await setDoc(doc(db, 'street_lights', id), { id, lightNo: no, loc: loc.trim() || 'Nizamabad', st: st.trim(), watts: Number(watts) || 150, on: true, fault: false, faultType: 'None' }); setLightNo(''); setSt(''); setStatusMsg('Added ' + no); };
  const changeLightState = async (l, m) => { await updateDoc(doc(db, 'street_lights', l.id), { on: m === 'ON', fault: m === 'FAULT', faultType: m === 'FAULT' ? 'Manual Fault Reported' : 'None' }); };
  const addManualTech = async (ev) => { ev.preventDefault(); if (!techId.trim() || !techName.trim()) return; const id = techId.trim().toUpperCase(); await setDoc(doc(db, 'tech_roster', id), { id, techId: id, name: techName.trim(), assignedLight: 'None' }); setSelTechId(id); setTechId(''); setTechName(''); setStatusMsg('Added ' + id); };
  const assignWorkToTech = async (ev) => { ev.preventDefault(); if (!selTechId || !selLightId || !faultReason.trim()) return; const t = techs.find((x) => x.techId === selTechId); const l = lights.find((x) => x.id === selLightId); if (!t || !l) return; await updateDoc(doc(db, 'tech_roster', t.techId), { assignedLight: l.lightNo }); await updateDoc(doc(db, 'street_lights', l.id), { on: false, fault: true, faultType: faultReason.trim() }); await setDoc(doc(db, 'fault_tasks', 't_' + l.id), { lightId: l.id, light: l.lightNo, area: l.loc + ', ' + l.st, issue: faultReason.trim(), status: 'Pending', techId: t.techId, techName: t.name, fix: '' }); setFaultReason(''); setStatusMsg('Assigned ' + l.lightNo + ' to ' + t.techId); };
  const clearAllRecords = async () => { for (const c of ['street_lights', 'tech_roster', 'fault_tasks']) { const s = await getDocs(collection(db, c)); for (const d of s.docs) await deleteDoc(doc(db, c, d.id)); } setStatusMsg('Cleared to 0'); };
  const downloadCsv = () => { const rows = [['Light No', 'Area', 'Street', 'Watts', 'Status', 'Fault'], ...lights.map((l) => [l.lightNo, l.loc, l.st, (l.watts || 150) + 'W', l.fault ? 'FAULT' : l.on ? 'ON' : 'OFF', l.faultType || 'None'])]; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv' })); a.download = 'street-light-report.csv'; a.click(); };

  const workingLights = lights.filter((l) => l.on && !l.fault);
  const faultLights = lights.filter((l) => l.fault);
  const completedRepairs = tasks.filter((t) => t.status === 'DONE').length;
  const totalWatts = workingLights.reduce((sum, l) => sum + (Number(l.watts) || 150), 0);
  const totalKwh = ((totalWatts * 10) / 1000).toFixed(2);

  const e = React.createElement;
  const card = { background: '#fff', border: '1px solid #cbd5e1', borderRadius: 10, padding: 18, marginBottom: 14, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' };
  const btn = { background: '#2563eb', color: '#fff', border: 'none', padding: '9px 14px', borderRadius: 6, cursor: 'pointer', fontSize: 13, marginRight: 8 };
  const inp = { width: '100%', padding: 10, border: '1px solid #cbd5e1', borderRadius: 6, marginBottom: 10, boxSizing: 'border-box', fontSize: 14 };

  if (!logged) return e('div', { style: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f1f5f9', fontFamily: 'sans-serif' } },
    e('div', { style: { ...card, width: 440, padding: 36 } },
      e('h2', { style: { margin: '0 0 22px 0', textAlign: 'center' } }, 'Smart Street Light — Admin'),
      e('div', { style: { display: 'flex', gap: 8, marginBottom: 16 } },
        e('button', { type: 'button', style: { ...btn, flex: 1, marginRight: 0, background: authMode === 'login' ? '#2563eb' : '#94a3b8' }, onClick: () => setAuthMode('login') }, 'Login'),
        e('button', { type: 'button', style: { ...btn, flex: 1, marginRight: 0, background: authMode === 'register' ? '#2563eb' : '#94a3b8' }, onClick: () => setAuthMode('register') }, 'Registration')
      ),
      e('form', { onSubmit: (ev) => { ev.preventDefault(); if (email && pass) saveAdmin(email, name); } },
        authMode === 'register' ? e('input', { style: inp, required: true, placeholder: 'Full Name', value: name, onChange: (ev) => setName(ev.target.value) }) : null,
        e('input', { style: inp, required: true, placeholder: 'Email / Username', value: email, onChange: (ev) => setEmail(ev.target.value) }),
        e('input', { style: inp, required: true, type: 'password', placeholder: 'Password', value: pass, onChange: (ev) => setPass(ev.target.value) }),
        e('button', { type: 'submit', style: { ...btn, width: '100%', marginRight: 0, marginBottom: 10 } }, authMode === 'login' ? 'Login' : 'Register')
      ),
      e('button', { type: 'button', style: { width: '100%', padding: 10, background: '#fff', border: '1px solid #cbd5e1', borderRadius: 6, cursor: 'pointer', fontWeight: 600 }, onClick: handleGoogle }, 'G  Sign up with Google')
    )
  );

  const sideBtn = (active) => ({ display: 'block', width: '100%', textAlign: 'left', padding: '11px 14px', marginBottom: 8, borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 600, background: active ? '#2563eb' : '#1e293b', color: '#fff' });

  return e('div', { style: { display: 'flex', minHeight: '100vh', background: '#f8fafc', fontFamily: 'sans-serif' } },
    e('div', { style: { width: 250, background: '#0f172a', color: '#fff', padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' } },
      e('div', null,
        e('h3', { style: { margin: '0 0 6px 0' } }, 'Smart Street Light'),
        e('p', { style: { fontSize: 12, color: '#94a3b8', margin: '0 0 22px 0' } }, logged),
        e('button', { type: 'button', style: sideBtn(sideTab === 'dash'), onClick: () => setSideTab('dash') }, 'Admin Dashboard'),
        e('button', { type: 'button', style: sideBtn(sideTab === 'lights'), onClick: () => setSideTab('lights') }, 'Manage Street Lights (' + lights.length + ')'),
        e('button', { type: 'button', style: sideBtn(sideTab === 'techs'), onClick: () => setSideTab('techs') }, 'Manage Technicians (' + techs.length + ')'),
        e('button', { type: 'button', style: sideBtn(sideTab === 'notif'), onClick: () => setSideTab('notif') }, 'Notifications (' + tasks.length + ')'),
        e('button', { type: 'button', style: sideBtn(sideTab === 'reports'), onClick: () => setSideTab('reports') }, 'Reports'),
        e('button', { type: 'button', style: sideBtn(sideTab === 'profile'), onClick: () => setSideTab('profile') }, 'Profile Info')
      ),
      e('button', { type: 'button', style: { ...btn, background: '#dc2626', width: '100%', marginRight: 0 }, onClick: async () => { await signOut(auth).catch(() => { }); localStorage.removeItem('ssl_admin'); setLogged(''); } }, 'Logout')
    ),
    e('div', { style: { flex: 1, padding: 24 } },
      e('div', { style: { ...card, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 } },
        e('div', null, e('strong', null, 'Admin Manual Control Panel '), null),
        e('form', { onSubmit: addManualTech, style: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } },
          e('input', { required: true, placeholder: 'Tech ID (TC001)', value: techId, onChange: (ev) => setTechId(ev.target.value), style: { width: 125, padding: 7, borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13 } }),
          e('input', { required: true, placeholder: 'Tech Name', value: techName, onChange: (ev) => setTechName(ev.target.value), style: { width: 135, padding: 7, borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13 } }),
          e('button', { type: 'submit', style: { ...btn, background: '#16a34a', padding: '7px 12px', marginRight: 0 } }, '+ Add Technician'),
          e('button', { type: 'button', style: { ...btn, background: '#dc2626', padding: '7px 12px', marginRight: 0 }, onClick: clearAllRecords }, 'Clear All to 0')
        )
      ),
      sideTab === 'dash' ? e('div', null,
        e('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12 } },
          e('div', { style: card }, e('div', null, 'Total Lights'), e('h2', null, lights.length)),
          e('div', { style: card }, e('div', null, 'Working (ON)'), e('h2', { style: { color: '#16a34a' } }, workingLights.length)),
          e('div', { style: card }, e('div', null, 'Fault Lights'), e('h2', { style: { color: '#dc2626' } }, faultLights.length)),
          e('div', { style: card }, e('div', null, 'No. of Technicians'), e('h2', null, techs.length)),
          e('div', { style: card }, e('div', null, 'Energy Usage'), e('h2', { style: { color: '#2563eb' } }, totalKwh + ' kWh'))
        ),
        e('div', { style: card }, e('h4', { style: { marginTop: 0 } }, 'Technician Info & Assigned Work (Live Table)'),
          techs.length === 0 ? e('p', { style: { color: '#64748b' } }, 'No technicians added yet. Use "+ Add Technician" above.') :
            e('table', { style: { width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 14 } },
              e('thead', null, e('tr', { style: { borderBottom: '2px solid #cbd5e1', background: '#f1f5f9' } },
                e('th', { style: { padding: 10 } }, 'Tech ID'), e('th', { style: { padding: 10 } }, 'Name'), e('th', { style: { padding: 10 } }, 'Assigned Work'), e('th', { style: { padding: 10 } }, 'Repair Status')
              )),
              e('tbody', null, techs.map((t) => {
                const task = tasks.find((tk) => tk.techId === t.techId || tk.light === t.assignedLight);
                return e('tr', { key: t.id, style: { borderBottom: '1px solid #e2e8f0' } },
                  e('td', { style: { padding: 10, fontWeight: 700 } }, t.techId), e('td', { style: { padding: 10 } }, t.name),
                  e('td', { style: { padding: 10, color: '#2563eb', fontWeight: 600 } }, t.assignedLight || 'Unassigned'),
                  e('td', { style: { padding: 10, color: task?.status === 'DONE' ? '#16a34a' : '#b45309', fontWeight: 600 } }, task ? (task.status === 'DONE' ? 'DONE — ' + task.fix : 'Pending (' + task.issue + ')') : 'Available')
                );
              }))
            )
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
        e('div', { style: card }, e('h4', { style: { marginTop: 0 } }, 'Manual Street Light Control (' + totalWatts + ' W Active = ' + totalKwh + ' kWh)'),
          lights.map((l) => e('div', { key: l.id, style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f1f5f9', flexWrap: 'wrap', gap: 8 } },
            e('span', null, e('strong', null, l.lightNo), ' — ' + l.loc + ', ' + l.st + ' (' + (l.watts || 150) + 'W)' + (l.fault ? ' [Fault: ' + (l.faultType || 'Needs Repair') + ']' : '')),
            e('div', null,
              e('strong', { style: { marginRight: 12, color: l.fault ? '#dc2626' : l.on ? '#16a34a' : '#64748b' } }, l.fault ? 'FAULT' : l.on ? 'ON' : 'OFF'),
              e('button', { type: 'button', style: { ...btn, background: '#16a34a', padding: '5px 10px' }, onClick: () => changeLightState(l, 'ON') }, 'ON'),
              e('button', { type: 'button', style: { ...btn, background: '#64748b', padding: '5px 10px' }, onClick: () => changeLightState(l, 'OFF') }, 'OFF'),
              e('button', { type: 'button', style: { ...btn, background: '#d97706', padding: '5px 10px' }, onClick: () => changeLightState(l, 'FAULT') }, 'Fault'),
              e('button', { type: 'button', style: { ...btn, background: '#dc2626', padding: '5px 10px', marginRight: 0 }, onClick: () => deleteDoc(doc(db, 'street_lights', l.id)) }, 'Delete')
            )
          ))
        )
      ) : null,
      sideTab === 'techs' ? e('div', null,
        e('div', { style: card }, e('h4', { style: { marginTop: 0 } }, 'Assign Light Work to Technician'),
          e('form', { onSubmit: assignWorkToTech, style: { display: 'grid', gridTemplateColumns: '1fr 1fr 1.5fr auto', gap: 10, alignItems: 'center' } },
            e('select', { style: { ...inp, marginBottom: 0 }, required: true, value: selTechId, onChange: (ev) => setSelTechId(ev.target.value) }, e('option', { value: '' }, '-- Select Tech --'), techs.map((t) => e('option', { key: t.id, value: t.techId }, t.techId + ' — ' + t.name))),
            e('select', { style: { ...inp, marginBottom: 0 }, required: true, value: selLightId, onChange: (ev) => setSelLightId(ev.target.value) }, e('option', { value: '' }, '-- Select Light --'), lights.map((l) => e('option', { key: l.id, value: l.id }, l.lightNo + ' (' + l.st + ')'))),
            e('input', { style: { ...inp, marginBottom: 0 }, required: true, placeholder: 'Fault Description', value: faultReason, onChange: (ev) => setFaultReason(ev.target.value) }),
            e('button', { type: 'submit', style: { ...btn, background: '#16a34a', marginRight: 0, padding: '10px 16px' } }, 'Assign Work')
          )
        ),
        e('div', { style: card }, e('h4', { style: { marginTop: 0 } }, 'Registered Technicians'),
          techs.map((t) => e('div', { key: t.id, style: { display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9' } },
            e('span', null, e('strong', null, t.techId), ' — ' + t.name + ' (Assigned: ' + (t.assignedLight || 'None') + ')'),
            e('button', { type: 'button', style: { ...btn, background: '#dc2626', padding: '4px 10px', marginRight: 0 }, onClick: () => deleteDoc(doc(db, 'tech_roster', t.id)) }, 'Remove')
          ))
        )
      ) : null,
      sideTab === 'notif' ? e('div', { style: card }, e('h3', { style: { marginTop: 0 } }, 'Notifications & Technician Updates'),
        tasks.length === 0 ? e('p', { style: { color: '#64748b' } }, 'No notifications yet.') : null,
        tasks.map((t) => e('div', { key: t.id, style: { padding: 12, marginBottom: 10, borderRadius: 8, borderLeft: '4px solid ' + (t.status === 'DONE' ? '#16a34a' : '#dc2626'), background: t.status === 'DONE' ? '#f0fdf4' : '#fef2f2' } },
          e('strong', null, t.status === 'DONE' ? 'Repair Completed: Light ' + t.light + ' by ' + (t.techId || 'Tech') : 'Fault Assigned: Light ' + t.light + ' (' + t.area + ')'),
          e('div', { style: { fontSize: 13, color: '#475569', marginTop: 4 } }, t.status === 'DONE' ? 'Fix: ' + t.fix : 'Issue: ' + t.issue + ' — Assigned to ' + (t.techId || '') + ' (' + (t.techName || '') + ')')
        ))
      ) : null,
      sideTab === 'reports' ? e('div', { style: card },
        e('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 } },
          e('h3', { style: { margin: 0 } }, 'System Reports'),
          e('div', null, e('button', { type: 'button', style: btn, onClick: downloadCsv }, 'Export CSV Report'), e('button', { type: 'button', style: { ...btn, background: '#0f172a', marginRight: 0 }, onClick: () => window.print() }, 'Print / Save PDF'))
        ),
        e('p', { style: { fontSize: 14, color: '#475569' } }, 'Total: ' + lights.length + ' | Working: ' + workingLights.length + ' | Faulty: ' + faultLights.length + ' | Completed: ' + completedRepairs + ' | Energy: ' + totalKwh + ' kWh'),
        lights.map((l) => e('div', { key: l.id, style: { display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9', fontSize: 14 } },
          e('span', null, l.lightNo + ' (' + l.loc + ', ' + l.st + ' — ' + (l.watts || 150) + 'W)'),
          e('span', null, l.fault ? 'FAULT: ' + (l.faultType || 'Needs Repair') : 'Operational (' + (l.on ? 'ON' : 'OFF') + ')')
        ))
      ) : null,
      sideTab === 'profile' ? e('div', { style: { ...card, maxWidth: 520 } },
        e('h3', { style: { marginTop: 0 } }, 'Admin Profile Info'),
        e('input', { style: { ...inp, background: '#f1f5f9' }, disabled: true, value: logged }),
        e('input', { style: inp, placeholder: 'Full Name', value: profile.name, onChange: (ev) => setProfile({ ...profile, name: ev.target.value }) }),
        e('input', { style: inp, placeholder: 'Role / Designation', value: profile.role, onChange: (ev) => setProfile({ ...profile, role: ev.target.value }) }),
        e('input', { style: inp, placeholder: 'Assigned Region / Zone', value: profile.zone, onChange: (ev) => setProfile({ ...profile, zone: ev.target.value }) }),
        e('input', { style: inp, placeholder: 'Contact Phone', value: profile.phone, onChange: (ev) => setProfile({ ...profile, phone: ev.target.value }) }),
        e('button', { type: 'button', style: btn, onClick: async () => { await setDoc(doc(db, 'admins', logged.replace(/[^a-zA-Z0-9]/g, '_')), profile, { merge: true }); setProfileSaved('Saved to Firebase!'); setTimeout(() => setProfileSaved(''), 3000); } }, 'Save Profile'),
        profileSaved ? e('span', { style: { color: '#16a34a', fontWeight: 600, fontSize: 13 } }, profileSaved) : null
      ) : null
    )
  );
}

