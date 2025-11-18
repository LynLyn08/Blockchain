import React, { useMemo } from 'react';
import { useParams, Link as RouterLink } from 'react-router-dom';
import {
  Box, Typography, Paper, Grid, Card, CardContent,
  Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Chip, Button, Link, Avatar, Divider, Stack
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import InventoryIcon from '@mui/icons-material/Inventory';
import QrCodeIcon from '@mui/icons-material/QrCode';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import TimelineIcon from '@mui/icons-material/Timeline';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';

function ItemDetailPage({ items, transactions, IPFS_GATEWAY }) {
  const { itemId } = useParams();

  const { item, itemHistory } = useMemo(() => {
    const foundItem = items.find(i => i.id === Number(itemId));
    if (!foundItem) {
      return { item: null, itemHistory: [] };
    }
    const history = transactions
      .filter(tx => tx.itemId === Number(itemId))
      .sort((a, b) => b.timestamp - a.timestamp);
    return { item: foundItem, itemHistory: history };
  }, [itemId, items, transactions]);

  const formatTimestamp = (timestamp) => {
    return new Date(Number(timestamp) * 1000).toLocaleString('vi-VN');
  };

  // Tính toán thống kê
  const statistics = useMemo(() => {
    let totalImport = 0;
    let totalExport = 0;
    
    itemHistory.forEach(tx => {
      if (tx.action === 'NHAP_KHO') {
        totalImport += Number(tx.quantityChange);
      } else {
        totalExport += Number(tx.quantityChange);
      }
    });

    return { totalImport, totalExport };
  }, [itemHistory]);

  if (!item) {
    return (
      <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 4, maxWidth: 500, mx: 'auto', mt: 4 }}>
        <InventoryIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
        <Typography variant="h5" sx={{ mb: 1, fontWeight: 'bold' }}>
          Không tìm thấy sản phẩm
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Sản phẩm với ID này không tồn tại trong hệ thống
        </Typography>
        <Button 
          component={RouterLink} 
          to="/warehouse" 
          variant="contained"
          startIcon={<ArrowBackIcon />} 
          sx={{ borderRadius: 2, px: 3 }}
        >
          Quay lại kho hàng
        </Button>
      </Paper>
    );
  }

  return (
    <Box>
      {/* Nút quay lại */}
      <Button 
        component={RouterLink} 
        to="/warehouse" 
        startIcon={<ArrowBackIcon />} 
        sx={{ 
          mb: 3, 
          borderRadius: 2,
          '&:hover': { transform: 'translateX(-4px)' },
          transition: 'transform 0.2s'
        }}
      >
        Quay lại kho hàng
      </Button>

      <Grid container spacing={3}>
        {/* Thông tin chi tiết sản phẩm */}
        <Grid item xs={12}>
          <Card 
            sx={{ 
              borderRadius: 4, 
              background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(168, 85, 247, 0.1) 100%)',
              border: '1px solid',
              borderColor: 'divider',
              overflow: 'hidden'
            }}
          >
            <CardContent sx={{ p: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <Avatar 
                  sx={{ 
                    width: 70, 
                    height: 70, 
                    mr: 3,
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    fontSize: 30
                  }}
                >
                  <InventoryIcon fontSize="large" />
                </Avatar>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                    {item.name}
                  </Typography>
                  <Stack direction="row" spacing={2} sx={{ mt: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <QrCodeIcon sx={{ fontSize: 18, color: 'primary.main' }} />
                      <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                        SKU: {item.sku || 'N/A'}
                      </Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                      ID: #{item.id}
                    </Typography>
                  </Stack>
                </Box>
                <Chip 
                  label={`${item.quantity} ${item.unit || 'sản phẩm'}`}
                  sx={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    fontWeight: 'bold',
                    fontSize: 18,
                    px: 2,
                    py: 3
                  }}
                />
              </Box>

              <Divider sx={{ my: 3 }} />

              <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                  <Paper 
                    elevation={0}
                    sx={{ 
                      p: 2.5, 
                      textAlign: 'center',
                      borderRadius: 3,
                      background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(52, 211, 153, 0.1) 100%)',
                      border: '1px solid',
                      borderColor: 'rgba(16, 185, 129, 0.2)'
                    }}
                  >
                    <TrendingUpIcon sx={{ fontSize: 40, color: '#10B981', mb: 1 }} />
                    <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#10B981' }}>
                      {statistics.totalImport}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Tổng nhập kho
                    </Typography>
                  </Paper>
                </Grid>

                <Grid item xs={12} md={4}>
                  <Paper 
                    elevation={0}
                    sx={{ 
                      p: 2.5, 
                      textAlign: 'center',
                      borderRadius: 3,
                      background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(248, 113, 113, 0.1) 100%)',
                      border: '1px solid',
                      borderColor: 'rgba(239, 68, 68, 0.2)'
                    }}
                  >
                    <TrendingDownIcon sx={{ fontSize: 40, color: '#EF4444', mb: 1 }} />
                    <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#EF4444' }}>
                      {statistics.totalExport}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Tổng xuất kho
                    </Typography>
                  </Paper>
                </Grid>

                <Grid item xs={12} md={4}>
                  <Paper 
                    elevation={0}
                    sx={{ 
                      p: 2.5, 
                      textAlign: 'center',
                      borderRadius: 3,
                      background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(147, 197, 253, 0.1) 100%)',
                      border: '1px solid',
                      borderColor: 'rgba(59, 130, 246, 0.2)'
                    }}
                  >
                    <TimelineIcon sx={{ fontSize: 40, color: '#3B82F6', mb: 1 }} />
                    <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#3B82F6' }}>
                      {itemHistory.length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Tổng giao dịch
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>

              <Divider sx={{ my: 3 }} />

              <Grid container spacing={2}>
                {item.batchNumber && (
                  <Grid item xs={12} sm={6}>
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        Số lô sản xuất
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                        {item.batchNumber}
                      </Typography>
                    </Box>
                  </Grid>
                )}
                {item.supplier && (
                  <Grid item xs={12} sm={6}>
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        Nhà cung cấp
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                        {item.supplier}
                      </Typography>
                    </Box>
                  </Grid>
                )}
                {item.createdAt && (
                  <Grid item xs={12} sm={6}>
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        Ngày tạo
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                        {new Date(item.createdAt * 1000).toLocaleString('vi-VN')}
                      </Typography>
                    </Box>
                  </Grid>
                )}
              </Grid>

              {(item.batchNumber || item.supplier || item.createdAt) && <Divider sx={{ my: 3 }} />}

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <AttachFileIcon sx={{ color: 'text.secondary' }} />
                <Typography variant="body1" sx={{ fontWeight: 600 }}>
                  Chứng từ IPFS:
                </Typography>
                <Link 
                  href={`${IPFS_GATEWAY}/${item.ipfsHash}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  sx={{ 
                    ml: 1,
                    textDecoration: 'none',
                    fontWeight: 'bold',
                    '&:hover': { textDecoration: 'underline' }
                  }}
                >
                  Xem tài liệu →
                </Link>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Lịch sử truy vết */}
        <Grid item xs={12}>
          <Paper sx={{ borderRadius: 4, overflow: 'hidden' }}>
            <Box sx={{ p: 3, background: 'linear-gradient(90deg, rgba(99, 102, 241, 0.05) 0%, rgba(168, 85, 247, 0.05) 100%)' }}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <TimelineIcon sx={{ color: 'primary.main', fontSize: 28 }} />
                <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                  Lịch sử truy vết
                </Typography>
                <Chip 
                  label={`${itemHistory.length} giao dịch`} 
                  size="small" 
                  sx={{ ml: 2, fontWeight: 'bold' }}
                />
              </Stack>
            </Box>

            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: 'rgba(0, 0, 0, 0.02)' }}>
                    <TableCell sx={{ fontWeight: 'bold', fontSize: 15 }}>Thời gian</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', fontSize: 15 }}>Hành động</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', fontSize: 15 }} align="center">Số lượng thay đổi</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {itemHistory.length > 0 ? (
                    itemHistory.map((tx) => (
                      <TableRow 
                        key={tx.transactionId} 
                        hover 
                        sx={{ 
                          '&:hover': { backgroundColor: 'rgba(99, 102, 241, 0.05)' },
                          borderLeft: tx.action === 'NHAP_KHO' ? '4px solid #10B981' : '4px solid #EF4444'
                        }}
                      >
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {formatTimestamp(tx.timestamp)}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Giao dịch #{tx.transactionId}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={tx.action === 'NHAP_KHO' ? '📦 Nhập kho' : '📤 Xuất kho'}
                            sx={{
                              background: tx.action === 'NHAP_KHO'
                                ? 'linear-gradient(135deg, #10B981, #34D399)'
                                : 'linear-gradient(135deg, #EF4444, #F87171)',
                              color: 'white',
                              fontWeight: 'bold',
                              px: 2
                            }}
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Typography 
                            variant="h6" 
                            sx={{ 
                              fontWeight: 'bold',
                              color: tx.action === 'NHAP_KHO' ? '#10B981' : '#EF4444'
                            }}
                          >
                            {tx.action === 'NHAP_KHO' ? '+' : '-'}{Number(tx.quantityChange)}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={3} align="center" sx={{ py: 6 }}>
                        <TimelineIcon sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
                        <Typography variant="body1" color="text.secondary">
                          Sản phẩm này chưa có giao dịch
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

export default ItemDetailPage;