import React, { useMemo } from 'react';
import { Grid, Card, CardContent, Typography, Box } from '@mui/material';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import styles from '../styles/Dashboard.module.css';

const COLORS = [
  '#3182CE', // Xanh lam
  '#38B2AC', // Xanh ngọc
  '#48BB78', // Xanh lá nhạt
  '#F6AD55', // Cam nhạt
  '#ED8936', // Cam đậm
  '#D69E2E', // Vàng nhạt
];

function Dashboard({ items, transactions, mode }) {
  const stats = useMemo(() => {
    const totalItems = items.length;
    const totalStock = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalTransactions = transactions.length;
    return { totalItems, totalStock, totalTransactions };
  }, [items, transactions]);

  const chartData = useMemo(
    () => items.map((item) => ({ name: item.name, value: item.quantity })),
    [items]
  );

  const StatCard = ({ title, value, icon, colorClass }) => (
    <Card
      className={`${styles.statCard} ${styles[colorClass]}`}
      sx={{
        transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
        '&:hover': {
          transform: 'scale(1.03)',
          boxShadow: mode === 'dark' ? '0 6px 16px rgba(0, 0, 0, 0.3)' : '0 4px 12px rgba(0, 0, 0, 0.1)',
        },
      }}
    >
      <CardContent>
        <Typography variant="h4" className={styles.statValue}>
          {icon} {value}
        </Typography>
        <Typography className={styles.statTitle}>{title}</Typography>
      </CardContent>
    </Card>
  );

  return (
    <div className={styles.dashboardContainer}>
      <Typography variant="h5" className={styles.pageTitle} sx={{ mb: 4 }}>
        📊 Tổng quan kho hàng
      </Typography>

      <Grid container spacing={3} className={styles.statsGrid}>
        <Grid item xs={12} sm={4}>
          <StatCard title="Tổng số mặt hàng" value={stats.totalItems} icon="📦" colorClass="cardBlue" />
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatCard title="Tổng lượng tồn kho" value={stats.totalStock} icon="📈" colorClass="cardTeal" />
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatCard title="Tổng số giao dịch" value={stats.totalTransactions} icon="🧾" colorClass="cardGreen" />
        </Grid>
      </Grid>

      <Card className={styles.chartCard} sx={{ mt: 4 }}>
        <CardContent>
          <Typography variant="h6" className={styles.chartTitle}>
            🥧 Tỷ lệ tồn kho theo mặt hàng
          </Typography>
          {items.length > 0 ? (
            <div className={styles.chartWrapper}>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={120}
                    dataKey="value"
                    nameKey="name"
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: mode === 'dark' ? '#2D3748' : '#FFFFFF',
                      borderRadius: '8px',
                      border: 'none',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <Typography className={styles.noDataText}>
              Chưa có dữ liệu để hiển thị biểu đồ.
            </Typography>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default Dashboard;