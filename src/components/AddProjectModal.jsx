import React, { useState } from 'react';
import { X } from 'lucide-react';

const LIFECYCLE_PHASES = ['Ideation', 'Planning', 'Execution', 'Assessment'];

export default function AddProjectModal({ isOpen, onClose, onSave }) {
  const [newProject, setNewProject] = useState({
    name: '',
    type: 'Process Improvement',
    phase: 'Ideation',
    stakeholders: '',
    nextAction: '',
    dueDate: '',
    progress: 0,
  });

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...newProject,
      stakeholders: newProject.stakeholders
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      progress: Number(newProject.progress),
      createdAt: new Date().toISOString(),
    });
    setNewProject({
      name: '',
      type: 'Process Improvement',
      phase: 'Ideation',
      stakeholders: '',
      nextAction: '',
      dueDate: '',
      progress: 0,
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center shrink-0">
          <h3 className="text-lg font-bold text-slate-800">Add New Project</h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          <form
            id="add-project-form"
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Project Name
              </label>
              <input
                required
                type="text"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                value={newProject.name}
                onChange={(e) =>
                  setNewProject({ ...newProject, name: e.target.value })
                }
                placeholder="e.g. Q4 Audit"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Lifecycle Phase
                </label>
                <select
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  value={newProject.phase}
                  onChange={(e) =>
                    setNewProject({ ...newProject, phase: e.target.value })
                  }
                >
                  {LIFECYCLE_PHASES.map((phase) => (
                    <option key={phase} value={phase}>
                      {phase}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Due Date
                </label>
                <input
                  required
                  type="date"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  value={newProject.dueDate}
                  onChange={(e) =>
                    setNewProject({ ...newProject, dueDate: e.target.value })
                  }
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Next Action Required
              </label>
              <input
                required
                type="text"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                value={newProject.nextAction}
                onChange={(e) =>
                  setNewProject({ ...newProject, nextAction: e.target.value })
                }
                placeholder="What needs to happen next?"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Stakeholders (comma separated)
              </label>
              <input
                type="text"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                value={newProject.stakeholders}
                onChange={(e) =>
                  setNewProject({ ...newProject, stakeholders: e.target.value })
                }
                placeholder="John D., Sarah Connor"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1 flex justify-between">
                <span>Progress</span>
                <span className="text-blue-600 font-bold">
                  {newProject.progress}%
                </span>
              </label>
              <input
                type="range"
                min="0"
                max="100"
                className="w-full accent-blue-600"
                value={newProject.progress}
                onChange={(e) =>
                  setNewProject({ ...newProject, progress: e.target.value })
                }
              />
            </div>
          </form>
        </div>

        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 mr-3"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="add-project-form"
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
          >
            Save Project
          </button>
        </div>
      </div>
    </div>
  );
}
