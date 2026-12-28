import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const emptyResume = {
  full_name: '', job_title: '', email: '', phone: '', location: '', website: '',
  summary: '', skills: [], education: [], experience: [], projects: [], template: 'classic'
};

function Field({ label, value, onChange, placeholder = '', type = 'text' }) {
  return <label className="field"><span>{label}</span><input type={type} value={value || ''} placeholder={placeholder} onChange={e => onChange(e.target.value)} /></label>;
}

function ListEditor({ title, items, setItems, fields }) {
  const add = () => setItems([...items, Object.fromEntries(fields.map(f => [f.key, '']))]);
  const update = (index, key, value) => setItems(items.map((item, i) => i === index ? { ...item, [key]: value } : item));
  const remove = index => setItems(items.filter((_, i) => i !== index));
  return <section className="form-section">
    <div className="section-heading"><h3>{title}</h3><button className="small-btn" type="button" onClick={add}>+ Add</button></div>
    {items.length === 0 && <p className="muted small">No entries added yet.</p>}
    {items.map((item, index) => <div className="repeat-card" key={index}>
      <button className="remove-btn" type="button" onClick={() => remove(index)} aria-label="Remove entry">×</button>
      {fields.map(field => <label className="field" key={field.key}><span>{field.label}</span>
        {field.multiline
          ? <textarea rows="3" value={item[field.key] || ''} placeholder={field.placeholder || ''} onChange={e => update(index, field.key, e.target.value)} />
          : <input value={item[field.key] || ''} placeholder={field.placeholder || ''} onChange={e => update(index, field.key, e.target.value)} />}
      </label>)}
    </div>)}
  </section>;
}

function ResumePreview({ resume }) {
  const modern = resume.template === 'modern';
  return <article className={`resume-paper ${modern ? 'modern' : ''}`}>
    <header className="resume-header">
      <h1>{resume.full_name || 'Your Name'}</h1>
      <h2>{resume.job_title || 'Professional Title'}</h2>
      <p>{[resume.email, resume.phone, resume.location, resume.website].filter(Boolean).join('  •  ') || 'Email • Phone • Location'}</p>
    </header>
    {resume.summary && <section><h3>PROFILE</h3><p>{resume.summary}</p></section>}
    {!!resume.skills.length && <section><h3>SKILLS</h3><p>{resume.skills.join('  •  ')}</p></section>}
    {!!resume.experience.length && <section><h3>EXPERIENCE</h3>{resume.experience.map((item, i) => <div className="preview-entry" key={i}>
      <div className="entry-top"><strong>{item.role || 'Role'}</strong><span>{item.duration}</span></div>
      <em>{item.company}</em><p>{item.description}</p>
    </div>)}</section>}
    {!!resume.education.length && <section><h3>EDUCATION</h3>{resume.education.map((item, i) => <div className="preview-entry" key={i}>
      <div className="entry-top"><strong>{item.degree || 'Degree'}</strong><span>{item.year}</span></div>
      <em>{item.institution}</em><p>{item.details}</p>
    </div>)}</section>}
    {!!resume.projects.length && <section><h3>PROJECTS</h3>{resume.projects.map((item, i) => <div className="preview-entry" key={i}>
      <strong>{item.name || 'Project name'}</strong><p>{item.description}</p>{item.technologies && <em>Technologies: {item.technologies}</em>}
    </div>)}</section>}
  </article>;
}

export default function App() {
  const [resume, setResume] = useState(emptyResume);
  const [saved, setSaved] = useState([]);
  const [message, setMessage] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [skillInput, setSkillInput] = useState('');

  const update = (key, value) => setResume(prev => ({ ...prev, [key]: value }));
  const loadSaved = async () => {
    try { const { data } = await axios.get(`${API}/resumes`); setSaved(data); }
    catch { setMessage('Could not connect to the API. Start the backend and check your database settings.'); }
  };
  useEffect(() => { loadSaved(); }, []);

  const addSkill = () => {
    const value = skillInput.trim();
    if (value && !resume.skills.includes(value)) update('skills', [...resume.skills, value]);
    setSkillInput('');
  };

  const saveResume = async () => {
    if (!resume.full_name.trim()) { setMessage('Please enter your full name before saving.'); return; }
    try {
      if (editingId) await axios.put(`${API}/resumes/${editingId}`, resume);
      else await axios.post(`${API}/resumes`, resume);
      setMessage('Resume saved successfully to the database.');
      setEditingId(null);
      await loadSaved();
    } catch (error) { setMessage(error.response?.data?.message || 'Unable to save. Check the backend and MySQL connection.'); }
  };

  const editResume = async id => {
    try {
      const { data } = await axios.get(`${API}/resumes/${id}`);
      setResume({ ...emptyResume, ...data });
      setEditingId(id);
      setMessage('Resume loaded. Make your changes and click Update Resume.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch { setMessage('Could not load this resume.'); }
  };

  const deleteResume = async id => {
    if (!window.confirm('Delete this saved resume?')) return;
    try { await axios.delete(`${API}/resumes/${id}`); await loadSaved(); setMessage('Resume deleted.'); }
    catch { setMessage('Could not delete this resume.'); }
  };

  const newResume = () => { setResume(emptyResume); setEditingId(null); setMessage('Started a new resume.'); };
  const preview = useMemo(() => <ResumePreview resume={resume} />, [resume]);

  return <div className="app-shell">
    <nav className="topbar"><a className="brand" href="#"><span className="brand-mark">CV</span> CraftCV</a><span className="top-note">Build a resume that opens doors</span></nav>
    <main className="container">
      <div className="hero"><div><p className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</p><h1>Create a resume that <span>stands out.</span></h1><p className="hero-copy">Add your details, choose a style, preview your resume, and save it for later.</p></div><button className="outline-btn" onClick={newResume}>＋ New resume</button></div>
      {message && <div className="notice" role="status">{message}<button onClick={() => setMessage('')} aria-label="Dismiss">×</button></div>}
      <div className="workspace">
        <section className="editor-panel">
          <div className="panel-title"><div><p className="eyebrow">STEP 01</p><h2>Personal details</h2></div><span className="status-dot">● Editor</span></div>
          <div className="form-grid">
            <Field label="Full name *" value={resume.full_name} onChange={v => update('full_name', v)} placeholder="e.g. Alex Morgan" />
            <Field label="Professional title" value={resume.job_title} onChange={v => update('job_title', v)} placeholder="e.g. Software Developer" />
            <Field label="Email" value={resume.email} onChange={v => update('email', v)} placeholder="alex@email.com" type="email" />
            <Field label="Phone" value={resume.phone} onChange={v => update('phone', v)} placeholder="+91 98765 43210" />
            <Field label="Location" value={resume.location} onChange={v => update('location', v)} placeholder="City, Country" />
            <Field label="Portfolio / LinkedIn" value={resume.website} onChange={v => update('website', v)} placeholder="linkedin.com/in/username" />
          </div>
          <label className="field"><span>Professional summary</span><textarea rows="4" value={resume.summary} onChange={e => update('summary', e.target.value)} placeholder="Write 2–3 sentences about your strengths and career goals." /></label>
          <section className="form-section">
            <h3>Skills</h3><p className="muted small">Add relevant technical and professional skills.</p>
            <div className="skill-entry"><input value={skillInput} onChange={e => setSkillInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill())} placeholder="e.g. React.js" /><button className="small-btn" type="button" onClick={addSkill}>Add skill</button></div>
            <div className="chips">{resume.skills.map(skill => <button key={skill} className="chip" onClick={() => update('skills', resume.skills.filter(s => s !== skill))}>{skill} ×</button>)}</div>
          </section>
          <ListEditor title="Experience" items={resume.experience} setItems={v => update('experience', v)} fields={[
            { key: 'role', label: 'Job title', placeholder: 'Software Developer Intern' },
            { key: 'company', label: 'Company' }, { key: 'duration', label: 'Duration', placeholder: 'Jun 2025 – Aug 2025' },
            { key: 'description', label: 'Responsibilities / achievements', multiline: true }
          ]} />
          <ListEditor title="Education" items={resume.education} setItems={v => update('education', v)} fields={[
            { key: 'degree', label: 'Degree / course' }, { key: 'institution', label: 'Institution' },
            { key: 'year', label: 'Year' }, { key: 'details', label: 'Additional details', multiline: true }
          ]} />
          <ListEditor title="Projects" items={resume.projects} setItems={v => update('projects', v)} fields={[
            { key: 'name', label: 'Project name' }, { key: 'technologies', label: 'Technologies used' },
            { key: 'description', label: 'Project description', multiline: true }
          ]} />
          <div className="form-actions"><button className="primary-btn" onClick={saveResume}>{editingId ? 'Update Resume' : 'Save Resume'}</button><button className="outline-btn" onClick={() => window.print()}>Print / Save PDF</button></div>
        </section>
        <section className="preview-panel">
          <div className="preview-toolbar"><div><p className="eyebrow">STEP 02</p><h2>Live preview</h2></div><select value={resume.template} onChange={e => update('template', e.target.value)} aria-label="Choose resume template"><option value="classic">Classic template</option><option value="modern">Modern template</option></select></div>
          {preview}
          <div className="saved-panel"><div className="section-heading"><h3>Saved resumes</h3><button className="text-btn" onClick={loadSaved}>Refresh</button></div>
            {saved.length === 0 ? <p className="muted small">Your saved resumes will appear here.</p> : saved.map(item => <div className="saved-item" key={item.id}><div><strong>{item.full_name}</strong><p>{item.job_title || 'Resume'} · {new Date(item.updated_at).toLocaleDateString()}</p></div><div className="saved-actions"><button onClick={() => editResume(item.id)}>Edit</button><button onClick={() => deleteResume(item.id)}>Delete</button></div></div>)}
          </div>
        </section>
      </div>
      <footer>CraftCV · A full-stack resume builder portfolio project</footer>
    </main>
  </div>;
}
