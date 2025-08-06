const DashboardCard = ({ title, count }) => (
  <div className="bg-gradient-to-br from-blue-600 to-blue-800 text-white p-6 rounded-lg shadow-lg">
    <div className="text-3xl font-bold">{count}</div>
    <div className="text-sm mt-1">{title}</div>
  </div>
);

export default DashboardCard;
