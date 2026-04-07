export const calculateRAG = (dueDateStr) => {
  if (!dueDateStr) return 'green';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDateStr);

  const diffTime = due - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return 'red';
  if (diffDays <= 3) return 'amber';
  return 'green';
};

export const getStatusColor = (status) => {
  switch (status) {
    case 'red':
      return 'bg-red-100 text-red-800 border-red-200';
    case 'amber':
      return 'bg-amber-100 text-amber-800 border-amber-200';
    case 'green':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    default:
      return 'bg-slate-100 text-slate-800 border-slate-200';
  }
};
