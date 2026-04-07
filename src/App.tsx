import React, { useState, useEffect } from 'react';
import {
  Search,
  Plus,
  Loader2,
  FolderKanban,
  AlertCircle,
  Clock,
  CheckCircle2,
  Calendar as CalendarIcon,
} from 'lucide-react';
import { onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import {
  collection,
  onSnapshot,
  addDoc,
  deleteDoc,
  doc,
  query,
} from 'firebase/firestore';

// Import our local files
import { auth, db } from './firebase';
import { calculateRAG, getStatusColor } from './utils/projectUtils';
import Sidebar from './components/Sidebar';
import AddProjectModal from './components/AddProjectModal';

export default function App() {
  const [user, setUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard'); // Navigation State

  useEffect(() => {
    signInAnonymously(auth).catch((err) => {
      console.error('Auth Failed:', err);
      alert(
        'Failed to authenticate. Have you enabled Anonymous Auth in Firebase?'
      );
    });

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (!currentUser) setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    setIsLoading(true);

    const projectsRef = collection(db, 'users', user.uid, 'projects');
    const q = query(projectsRef);

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const fetchedProjects = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setProjects(fetchedProjects);
        setIsLoading(false);
      },
      (error) => {
        console.error('Firestore Listen Error:', error);
        alert(
          `Database error: ${error.message}\nMake sure your Firestore rules allow reading.`
        );
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const handleSaveProject = async (projectData) => {
    if (!user) {
      alert('You are not authenticated.');
      return;
    }
    try {
      await addDoc(collection(db, 'users', user.uid, 'projects'), projectData);
      setIsAddModalOpen(false); // Only closes if save is successful
    } catch (err) {
      console.error('Failed to save project:', err);
      alert(
        `Failed to save: ${err.message}\nCheck your Firestore write permissions.`
      );
    }
  };

  const handleDeleteProject = async (projectId) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'projects', projectId));
    } catch (err) {
      alert(`Failed to delete: ${err.message}`);
    }
  };

  const openGoogleCalendar = (project) => {
    const text = encodeURIComponent(`BPO Check-in: ${project.name}`);
    const details = encodeURIComponent(
      `Phase: ${project.phase}\nAction: ${
        project.nextAction
      }\nStakeholders: ${project.stakeholders?.join(', ')}`
    );
    window.open(
      `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&details=${details}`,
      '_blank'
    );
  };

  const getStatusIcon = (status) => {
    if (status === 'red') return <AlertCircle className="w-4 h-4 mr-1" />;
    if (status === 'amber') return <Clock className="w-4 h-4 mr-1" />;
    return <CheckCircle2 className="w-4 h-4 mr-1" />;
  };

  // --- Derived Data for Views ---
  const filteredProjects = projects.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeProjectsWithStatus = filteredProjects
    .map((p) => ({
      ...p,
      calculatedStatus: calculateRAG(p.dueDate),
    }))
    .sort((a, b) => {
      const weights = { red: 1, amber: 2, green: 3 };
      return weights[a.calculatedStatus] - weights[b.calculatedStatus];
    });

  const urgentActions = activeProjectsWithStatus.filter(
    (p) => p.calculatedStatus === 'red' || p.calculatedStatus === 'amber'
  );

  // Extract unique stakeholders for the Stakeholders tab
  const allStakeholders = [
    ...new Set(projects.flatMap((p) => p.stakeholders || [])),
  ];

  if (isLoading && !user) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900">
      <Sidebar user={user} activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0">
          <div className="relative w-64 md:w-96">
            <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search projects..."
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm outline-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center transition"
          >
            <Plus className="w-5 h-5 mr-1" /> New Project
          </button>
        </header>

        {/* Dynamic Content Based on Navigation */}
        <div className="flex-1 overflow-auto p-6">
          {/* VIEW: DASHBOARD */}
          {activeTab === 'dashboard' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center shadow-sm">
                  <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mr-4">
                    <FolderKanban />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Active Projects</p>
                    <p className="text-2xl font-bold">{projects.length}</p>
                  </div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center shadow-sm">
                  <div className="w-12 h-12 bg-red-100 text-red-600 rounded-lg flex items-center justify-center mr-4">
                    <AlertCircle />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Urgent</p>
                    <p className="text-2xl font-bold">{urgentActions.length}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                <div className="xl:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="px-6 py-4 border-b bg-slate-50">
                    <h3 className="font-semibold">Project Portfolio</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-white text-slate-500 text-xs uppercase border-b">
                          <th className="px-6 py-3">Project</th>
                          <th className="px-6 py-3">Status</th>
                          <th className="px-6 py-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {activeProjectsWithStatus.map((project) => (
                          <tr key={project.id} className="hover:bg-slate-50">
                            <td className="px-6 py-4 font-semibold text-sm">
                              {project.name}
                            </td>
                            <td className="px-6 py-4">
                              <span
                                className={`inline-flex items-center px-2 py-1 rounded text-xs border ${getStatusColor(
                                  project.calculatedStatus
                                )}`}
                              >
                                {getStatusIcon(project.calculatedStatus)}{' '}
                                {project.calculatedStatus}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <button
                                onClick={() => handleDeleteProject(project.id)}
                                className="text-slate-400 hover:text-red-500 text-xs transition"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="xl:col-span-1 bg-white rounded-xl border border-slate-200 shadow-sm">
                  <div className="px-6 py-4 border-b bg-slate-50">
                    <h3 className="font-semibold flex items-center">
                      <AlertCircle className="w-5 h-5 text-amber-500 mr-2" />{' '}
                      Action Required
                    </h3>
                  </div>
                  <div className="p-4 space-y-4">
                    {urgentActions.map((action) => (
                      <div
                        key={action.id}
                        className="p-4 rounded-lg border border-slate-200 bg-slate-50 hover:border-blue-300 transition"
                      >
                        <span className="text-xs font-bold text-red-600">
                          Due: {action.dueDate}
                        </span>
                        <h4 className="font-semibold text-sm mt-1">
                          {action.name}
                        </h4>
                        <p className="text-sm text-slate-600 mb-3">
                          {action.nextAction}
                        </p>
                        <button
                          onClick={() => openGoogleCalendar(action)}
                          className="text-xs bg-white border border-slate-300 hover:border-blue-500 px-3 py-1.5 rounded-md flex items-center shadow-sm"
                        >
                          <CalendarIcon className="w-3 h-3 mr-1" /> Meet
                        </button>
                      </div>
                    ))}
                    {urgentActions.length === 0 && (
                      <p className="text-sm text-slate-500 text-center py-4">
                        No urgent actions pending.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* VIEW: ALL PROJECTS */}
          {activeTab === 'projects' && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b bg-slate-50">
                <h3 className="font-semibold">Master Project List</h3>
              </div>
              <div className="p-6">
                {activeProjectsWithStatus.map((project) => (
                  <div
                    key={project.id}
                    className="mb-4 p-4 border border-slate-200 rounded-lg flex justify-between items-center"
                  >
                    <div>
                      <h4 className="font-bold text-lg">{project.name}</h4>
                      <p className="text-sm text-slate-500">
                        Phase: {project.phase} | Due: {project.dueDate}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                        project.calculatedStatus
                      )}`}
                    >
                      {project.calculatedStatus}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW: STAKEHOLDERS */}
          {activeTab === 'stakeholders' && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
              <h3 className="font-semibold mb-6 text-lg border-b pb-4">
                Stakeholders Directory
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {allStakeholders.map((person, i) => (
                  <div
                    key={i}
                    className="flex items-center p-4 border border-slate-200 rounded-lg shadow-sm bg-slate-50"
                  >
                    <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold mr-3 shadow-sm">
                      {person
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .substring(0, 2)
                        .toUpperCase()}
                    </div>
                    <span className="font-medium text-slate-700">{person}</span>
                  </div>
                ))}
                {allStakeholders.length === 0 && (
                  <p className="text-slate-500">No stakeholders mapped yet.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      <AddProjectModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSave={handleSaveProject}
      />
    </div>
  );
}
