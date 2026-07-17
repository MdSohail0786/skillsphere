export const formatCurrency = (amount, currency = 'INR') =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);

export const formatDate = (date, options = {}) =>
  new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', ...options }).format(new Date(date));

export const timeAgo = (date) => {
  const seconds = Math.floor((Date.now() - new Date(date)) / 1000);
  const intervals = [
    [31536000, 'year'], [2592000, 'month'], [86400, 'day'],
    [3600, 'hour'], [60, 'minute'], [1, 'second'],
  ];
  for (const [s, label] of intervals) {
    const count = Math.floor(seconds / s);
    if (count >= 1) return `${count} ${label}${count > 1 ? 's' : ''} ago`;
  }
  return 'just now';
};

export const truncate = (str, n = 100) => str?.length > n ? str.substring(0, n) + '...' : str;

export const getInitials = (name = '') =>
  name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

export const getErrorMessage = (error) =>
  error?.response?.data?.message || error?.message || 'Something went wrong';

export const slugify = (str) =>
  str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

export const cn = (...classes) => classes.filter(Boolean).join(' ');

export const debounce = (fn, delay) => {
  let timer;
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), delay); };
};

export const CATEGORIES = [
  'Web Development', 'Mobile Development', 'UI/UX Design', 'Graphic Design',
  'Content Writing', 'Digital Marketing', 'Video Editing', 'Data Science',
  'Machine Learning', 'DevOps & Cloud', 'Cybersecurity', 'Blockchain',
  'Photography', 'Music & Audio', 'Translation', 'Virtual Assistant',
  'Accounting & Finance', 'Legal', 'Architecture', 'Engineering',
];

export const SKILLS = [
  'React', 'Node.js', 'Python', 'JavaScript', 'TypeScript', 'Vue.js', 'Angular',
  'MongoDB', 'PostgreSQL', 'MySQL', 'AWS', 'Docker', 'Kubernetes', 'Figma',
  'Adobe XD', 'Photoshop', 'Illustrator', 'Flutter', 'React Native', 'Swift',
  'Kotlin', 'Java', 'PHP', 'Laravel', 'Django', 'FastAPI', 'Go', 'Rust',
  'Tailwind CSS', 'Bootstrap', 'GraphQL', 'REST API', 'Git', 'Linux',
];
