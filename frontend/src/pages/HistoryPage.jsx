import React, { useState } from 'react';
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Typography, Chip, TablePagination, Box, ToggleButtonGroup, ToggleButton
} from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import ViewListIcon from '@mui/icons-material/ViewList';

function HistoryPage({ transactions, items }) {
  const [page, setPage] = useState(0);           // Trang hiện tại
  const [rowsPerPage, setRowsPerPage] = useState(5); // Số dòng mỗi trang
  const [filterAction, setFilterAction] = useState('ALL'); // Bộ lọc: ALL, NHAP_KHO, XUAT_KHO

  const getItemNameById = (id) => {
    const item = items.find(i => i.id === id);
    return item ? item.name : 'Không rõ';
  };

  const formatTimestamp = (timestamp) => {
    return new Date(Number(timestamp) * 1000).toLocaleString('vi-VN');
  };

  // Lọc giao dịch theo trạng thái
  const filteredTransactions = transactions.filter((tx) => {
    if (filterAction === 'ALL') return true;
    return tx.action === filterAction;
  });

  // Sắp xếp ngược để hiển thị mới nhất trước
  const reversedTransactions = filteredTransactions.slice().reverse();

  // Lấy dữ liệu cho trang hiện tại
  const paginatedTransactions = reversedTransactions.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  // Xử lý khi đổi trang
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  // Xử lý khi đổi số dòng/trang
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Xử lý khi thay đổi bộ lọc
  const handleFilterChange = (event, newFilter) => {
    if (newFilter !== null) {
      setFilterAction(newFilter);
      setPage(0); // Reset về trang đầu khi đổi bộ lọc
    }
  };

  return (
    <Paper sx={{ p: 2, borderRadius: 4 }}>
      <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>
        📜 Lịch sử Xuất/Nhập kho
      </Typography>

      {/* Bộ lọc theo trạng thái */}
      <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
        <FilterListIcon sx={{ color: 'text.secondary' }} />
        <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'text.secondary' }}>
          Lọc theo:
        </Typography>
        <ToggleButtonGroup
          value={filterAction}
          exclusive
          onChange={handleFilterChange}
          size="small"
          sx={{
            '& .MuiToggleButton-root': {
              textTransform: 'none',
              borderRadius: 2,
              px: 2,
            },
          }}
        >
          <ToggleButton value="ALL">
            <ViewListIcon sx={{ mr: 0.5, fontSize: 18 }} />
            Tất cả
          </ToggleButton>
          <ToggleButton value="NHAP_KHO">
            <FileDownloadIcon sx={{ mr: 0.5, fontSize: 18 }} />
            Nhập kho
          </ToggleButton>
          <ToggleButton value="XUAT_KHO">
            <FileUploadIcon sx={{ mr: 0.5, fontSize: 18 }} />
            Xuất kho
          </ToggleButton>
        </ToggleButtonGroup>
        
        {/* Hiển thị số lượng kết quả */}
        <Typography variant="body2" sx={{ color: 'text.secondary', ml: 'auto' }}>
          Tìm thấy <strong>{filteredTransactions.length}</strong> giao dịch
        </Typography>
      </Box>

      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>Thời gian</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Sản phẩm</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Hành động</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }} align="center">Số lượng</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredTransactions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  {filterAction === 'ALL' 
                    ? 'Chưa có giao dịch nào.' 
                    : `Không tìm thấy giao dịch ${filterAction === 'NHAP_KHO' ? 'nhập kho' : 'xuất kho'}.`
                  }
                </TableCell>
              </TableRow>
            ) : (
              paginatedTransactions.map((tx) => (
                <TableRow
                  key={tx.transactionId}
                  hover
                  sx={{ '&:hover': { background: 'rgba(0, 0, 0, 0.04)' } }}
                >
                  <TableCell>{formatTimestamp(tx.timestamp)}</TableCell>
                  <TableCell>{getItemNameById(Number(tx.itemId))}</TableCell>
                  <TableCell>
                    <Chip
                      label={tx.action === 'NHAP_KHO' ? 'Nhập kho' : 'Xuất kho'}
                      sx={{
                        background: tx.action === 'NHAP_KHO'
                          ? 'linear-gradient(45deg, #10B981, #34D399)'
                          : 'linear-gradient(45deg, #EF4444, #F87171)',
                        color: 'white',
                        fontWeight: 'bold',
                      }}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="center">{Number(tx.quantityChange)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Phân trang */}
      {filteredTransactions.length > 0 && (
        <TablePagination
          component="div"
          count={filteredTransactions.length}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          labelRowsPerPage="Số dòng mỗi trang:"
          rowsPerPageOptions={[5, 10, 20, 50]}
        />
      )}
    </Paper>
  );
}

export default HistoryPage;
