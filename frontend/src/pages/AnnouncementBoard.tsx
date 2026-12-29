interface Announcement {
  _id: string;
  title: string;
  content: string;
  createdBy: string;
  targetRole: string;
  priority: 'low' | 'medium' | 'high';
  expiryDate?: string;   // API returns ISO string
  isActive: boolean;
  createdAt: string;     // API returns ISO string
}

interface AnnouncementForm {
  title: string;
  content: string;
  targetRole: string;
  priority: string;
  expiryDate: string;
}

export const AnnouncementBoard: React.FC = () => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<AnnouncementForm>({
    title: '',
    content: '',
    targetRole: 'all',
    priority: 'medium',
    expiryDate: '',
  });

  const fetchAnnouncements = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/announcements`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAnnouncements(response.data.data || []);
    } catch (err) {
      const axiosError = err as AxiosError<{ message?: string }>;
      setError(
        axiosError.response?.data?.message || 'Failed to load announcements'
      );
      console.error('Fetch announcements error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/announcements`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFormData({
        title: '',
        content: '',
        targetRole: 'all',
        priority: 'medium',
        expiryDate: '',
      });
      setShowForm(false);
      await fetchAnnouncements();
    } catch (err) {
      const axiosError = err as AxiosError<{ message?: string }>;
      setError(
        axiosError.response?.data?.message || 'Failed to create announcement'
      );
      console.error('Create announcement error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this announcement?')) {
      return;
    }
    setDeletingId(id);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/announcements/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      // Optimistic removal so the UI feels instant
      setAnnouncements((prev) => prev.filter((ann) => ann._id !== id));
    } catch (err) {
      const axiosError = err as AxiosError<{ message?: string }>;
      setError(
        axiosError.response?.data?.message || 'Failed to delete announcement'
      );
      console.error('Delete announcement error:', err);
      // Optionally refetch to restore correct state if delete failed
      await fetchAnnouncements();
    } finally {
      setDeletingId(null);
    }
  };

  const filteredAnnouncements = announcements.filter(
    (ann) =>
      ann.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ann.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isExpired = (ann: Announcement) => {
    if (!ann.expiryDate) return false;
    return new Date(ann.expiryDate) < new Date();
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'low':
        return 'bg-green-100 text-green-800 border-green-300';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center text-gray-500">
        Loading announcements…
      </div>
    );
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {error && (
        <div className="mb-6 p-4 rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          Announcement Board
        </h1>
        <p className="text-gray-600">
          Manage and post school announcements
        </p>
      </div>

      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3.5 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search announcements…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <Plus size={20} />
          New Announcement
        </button>
      </div>

      {showForm && (
        <div className="mb-6 p-6 rounded-lg border border-gray-200 bg-white shadow-sm">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">
            Create Announcement
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                className="block w-full rounded-lg border border-gray-300 p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Content
              </label>
              <textarea
                value={formData.content}
                onChange={(e) =>
                  setFormData({ ...formData, content: e.target.value })
                }
                className="block w-full rounded-lg border border-gray-300 p-2 h-24 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Target Role
                </label>
                <select
                  value={formData.targetRole}
                  onChange={(e) =>
                    setFormData({ ...formData, targetRole: e.target.value })
                  }
                  className="block w-full rounded-lg border border-gray-300 p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                >
                  <option value="all">All</option>
                  <option value="admin">Admin Only</option>
                  <option value="teacher">Teachers</option>
                  <option value="student">Students</option>
                  <option value="parent">Parents</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Priority
                </label>
                <select
                  value={formData.priority}
                  onChange={(e) =>
                    setFormData({ ...formData, priority: e.target.value })
                  }
                  className="block w-full rounded-lg border border-gray-300 p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Expiry Date
                </label>
                <input
                  type="date"
                  value={formData.expiryDate}
                  onChange={(e) =>
                    setFormData({ ...formData, expiryDate: e.target.value })
                  }
                  className="block w-full rounded-lg border border-gray-300 p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-4">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 px-4 py-2 rounded-lg bg-blue-600 text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {submitting ? 'Posting…' : 'Post Announcement'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="flex-1 px-4 py-2 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-400"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {filteredAnnouncements.length > 0 ? (
          filteredAnnouncements.map((ann) => {
            const expired = isExpired(ann);
            return (
              <div
                key={ann._id}
                className={`p-5 rounded-lg border border-gray-200 bg-white shadow-sm border-l-4 ${getPriorityColor(
                  ann.priority
                )}`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    {(ann.priority === 'high' || expired) && (
                      <Pin
                        className={`text-red-600 ${expired ? 'opacity-50' : ''}`}
                        size={20}
                        aria-label={expired ? 'Expired' : 'High priority'}
                      />
                    )}
                    <div>
                      <h3 className="text-xl font-semibold text-gray-800">
                        {ann.title}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {new Date(ann.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${getPriorityColor(
                        ann.priority
                      )}`}
                    >
                      {ann.priority.charAt(0).toUpperCase() +
                        ann.priority.slice(1)}
                    </span>
                    {expired && (
                      <span className="px-2 py-1 rounded text-xs bg-gray-100 text-gray-600">
                        Expired
                      </span>
                    )}
                    <button
                      onClick={() => handleDelete(ann._id)}
                      disabled={deletingId === ann._id}
                      aria-label={`Delete announcement: ${ann.title}`}
                      className={`text-red-500 hover:text-red-700 disabled:opacity-50 ${
                        deletingId === ann._id ? 'cursor-not-allowed' : ''
                      }`}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>

                <p className="text-gray-700 mb-3">{ann.content}</p>

                <div className="flex justify-between items-center text-sm text-gray-500">
                  <span>Target: {ann.targetRole}</span>
                  {ann.expiryDate && (
                    <span>
                      Expires:{' '}
                      {new Date(ann.expiryDate).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="p-8 rounded-lg border border-gray-200 bg-white text-center">
            <p className="text-gray-500">No announcements found</p>
          </div>
        )}
      </div>
    </div>
  );
};
