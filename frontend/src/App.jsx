import { useState, useMemo, useEffect, useCallback } from "react";
import { Routes, Route } from "react-router-dom";
import { ethers } from "ethers";
import { create } from "ipfs-http-client";
import WarehouseABI from "./Warehouse.json";
import { CONTRACT_ADDRESS, IPFS_GATEWAY } from "./config";

// Import react-toastify
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Import các trang và layout
import MainLayout from "./components/MainLayout";
import Dashboard from "./pages/Dashboard.jsx";
import WarehousePage from "./pages/WarehousePage";
import HistoryPage from "./pages/HistoryPage";
import ItemDetailPage from './pages/ItemDetailPage';
import AdminPage from "./pages/AdminPage";

// Import các thành phần giao diện
import {
  Button,
  Card,
  Typography,
  Box,
  Menu,
  MenuItem,
  Fade,
  CssBaseline,
} from "@mui/material";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import LogoutIcon from "@mui/icons-material/Logout";

// Import CSS module
import styles from "./App.module.css";

// --- IPFS CẤU HÌNH ---
const ipfs = create({ host: "localhost", port: 5001, protocol: "http" });

function App() {
  // --- STATE ---
  const [account, setAccount] = useState(null);
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState(localStorage.getItem("theme") || "dark");
  const [items, setItems] = useState([]);
  const [transactions, setTransactions] = useState([]);

  // State cho chức năng phân quyền
  const [isOwner, setIsOwner] = useState(false);
  const [managers, setManagers] = useState([]);
  const [newManagerAddress, setNewManagerAddress] = useState('');

  // State cho form và bảng
  const [itemSku, setItemSku] = useState("");
  const [itemName, setItemName] = useState("");
  const [itemBatchNumber, setItemBatchNumber] = useState("");
  const [itemQuantity, setItemQuantity] = useState("");
  const [itemUnit, setItemUnit] = useState("");
  const [itemSupplier, setItemSupplier] = useState("");
  const [file, setFile] = useState(null);
  const [exportQuantities, setExportQuantities] = useState({});
  const [anchorEl, setAnchorEl] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  // --- TÍNH TOÁN BIẾN isAuthorized ---
  const isAuthorized = useMemo(() => {
    if (!account) return false;
    // Chuyển đổi địa chỉ sang chữ thường để so sánh cho chắc chắn
    const lowerCaseAccount = account.toLowerCase();
    // Đảm bảo managers là mảng trước khi map
    const lowerCaseManagers = Array.isArray(managers) ? managers.map(m => m.toLowerCase()) : [];
    
    return isOwner || lowerCaseManagers.includes(lowerCaseAccount);
  }, [account, isOwner, managers]);


  // --- THEME ---
  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          ...(mode === "dark"
            ? {
                background: { default: "#0f0f12", paper: "#1b1b2a" },
                primary: { main: "#61dafb" },
                text: { primary: "#ffffff" },
              }
            : {
                background: { default: "#f4f6f8", paper: "#ffffff" },
                primary: { main: "#1976d2" },
                text: { primary: "#000000" },
              }),
        },
      }),
    [mode]
  );

  const toggleMode = () => {
    const newMode = mode === "dark" ? "light" : "dark";
    setMode(newMode);
    localStorage.setItem("theme", newMode);
  };

  const handleMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  // --- LOGIC ---
  const loadBlockchainData = useCallback(async (contractInstance, currentAccount) => {
    if (!contractInstance || !currentAccount) return;
    setLoading(true);
    try {
      const [contractOwner, itemCount, historyData, managersData] = await Promise.all([
        contractInstance.owner(),
        contractInstance.nextItemId(),
        contractInstance.getTransactionHistory(),
        contractInstance.getAllManagers(),
      ]);

      const itemsArray = [];
      for (let i = 0; i < itemCount; i++) {
        const item = await contractInstance.items(i);
        // Đảm bảo mỗi item có key unique và stable
        itemsArray.push({ 
          id: Number(item.id),
          sku: item.sku || '',
          name: item.name,
          batchNumber: item.batchNumber || '',
          quantity: Number(item.quantity),
          unit: item.unit || '',
          supplier: item.supplier || '',
          ipfsHash: item.ipfsHash,
          createdAt: Number(item.createdAt) || 0
        });
      }

      const ownerCheck = currentAccount.toLowerCase() === contractOwner.toLowerCase();
      
      // Batch update để tránh multiple re-renders
      setIsOwner(ownerCheck);
      setManagers(managersData);
      setTransactions(historyData.map(tx => ({
        transactionId: Number(tx.transactionId), 
        itemId: Number(tx.itemId), 
        action: tx.action,
        quantityChange: Number(tx.quantityChange), 
        actor: tx.actor, 
        timestamp: Number(tx.timestamp),
      })));
      
      // Set items sau cùng để UI update đồng bộ
      setItems(itemsArray);

    } catch (error) {
      console.error("Lỗi khi tải dữ liệu từ blockchain:", error);
      toast.error("Không thể tải dữ liệu từ blockchain.");
    } finally {
      setLoading(false);
    }
  }, []);

  const setupApplication = useCallback(async (accountAddress) => {
    try {
        setAccount(accountAddress);
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const contractInstance = new ethers.Contract(CONTRACT_ADDRESS, WarehouseABI.abi, signer);
        setContract(contractInstance);
        await loadBlockchainData(contractInstance, accountAddress);
    } catch (error) {
        console.error("Lỗi setupApplication:", error);
        toast.error("Khởi tạo ứng dụng thất bại.");
    }
  }, [loadBlockchainData]);

  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
        if (accounts.length > 0) {
          await setupApplication(accounts[0]);
        }
      } catch (error) {
        console.error("Lỗi kết nối ví:", error);
        toast.error("❌ Kết nối thất bại!");
      }
    } else {
      toast.warn("Vui lòng cài đặt MetaMask!");
    }
  };

  const disconnectWallet = useCallback(() => {
    setAccount(null); setContract(null); setItems([]); setTransactions([]); setIsOwner(false); setManagers([]); handleMenuClose();
  }, []);

  useEffect(() => {
    const checkIfWalletIsConnected = async () => {
      if (window.ethereum) {
        try {
          const accounts = await window.ethereum.request({ method: "eth_accounts" });
          if (accounts.length > 0) {
            await setupApplication(accounts[0]);
          }
        } catch (error) {
          console.error("Không thể tự động kết nối ví:", error);
        }
      }
    };
    checkIfWalletIsConnected();
    if (window.ethereum) {
      const handleAccountsChanged = (accounts) => {
        if (accounts.length > 0) {
          setupApplication(accounts[0]);
        } else {
          disconnectWallet();
        }
      };
      window.ethereum.on("accountsChanged", handleAccountsChanged);
      return () => {
        window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      };
    }
  }, [setupApplication, disconnectWallet]);

  const addManager = async (event) => {
    event.preventDefault();
    if (!contract || !newManagerAddress || !ethers.isAddress(newManagerAddress)) {
      toast.warn("Vui lòng nhập địa chỉ Manager hợp lệ."); return;
    }
    setLoading(true);
    const toastId = toast.loading("Đang gửi giao dịch thêm Manager...");
    try {
      const tx = await contract.addManager(newManagerAddress);
      await tx.wait();
      setNewManagerAddress('');
      await loadBlockchainData(contract, account); // Load lại toàn bộ dữ liệu
      toast.update(toastId, { render: "✅ Thêm Manager thành công!", type: "success", isLoading: false, autoClose: 5000 });
    } catch (error) {
      console.error("Lỗi khi thêm Manager:", error);
      const reason = error.reason || "Giao dịch bị từ chối.";
      toast.update(toastId, { render: `❌ Lỗi: ${reason}`, type: "error", isLoading: false, autoClose: 5000 });
    } finally {
      setLoading(false);
    }
  };

  const removeManager = async (managerAddress) => {
    if (!contract || !window.confirm(`Bạn có chắc muốn xóa Manager: ${managerAddress}?`)) return;
    setLoading(true);
    const toastId = toast.loading(`Đang gửi giao dịch xóa Manager...`);
    try {
      const tx = await contract.removeManager(managerAddress);
      await tx.wait();
      await loadBlockchainData(contract, account); // Load lại toàn bộ dữ liệu
      toast.update(toastId, { render: "🗑️ Xóa Manager thành công!", type: "success", isLoading: false, autoClose: 5000 });
    } catch (error) {
      console.error("Lỗi khi xóa Manager:", error);
      const reason = error.reason || "Giao dịch bị từ chối.";
      toast.update(toastId, { render: `❌ Lỗi: ${reason}`, type: "error", isLoading: false, autoClose: 5000 });
    } finally {
      setLoading(false);
    }
  };

  const captureFile = (event) => setFile(event.target.files[0]);

  const addItem = async (event) => {
    event.preventDefault();
    if (!contract) {
      toast.error("❌ Chưa kết nối với smart contract."); return;
    }
    if (!itemSku || !itemName || !itemQuantity) {
      toast.warn("⚠️ Vui lòng điền đầy đủ thông tin: SKU, tên sản phẩm và số lượng."); return;
    }
    if (!file) {
      toast.warn("⚠️ Vui lòng tải lên hóa đơn/chứng từ."); return;
    }
    
    // Kiểm tra SKU trùng trước khi gửi giao dịch
    const skuExists = items.some(item => item.sku && item.sku.toLowerCase() === itemSku.toLowerCase());
    if (skuExists) {
      toast.error("❌ Mã SKU đã tồn tại! Vui lòng sử dụng mã SKU khác.");
      return;
    }
    
    setLoading(true);
    const toastId = toast.loading("Đang kiểm tra quyền và gửi giao dịch...");
    try {
      // Upload file lên IPFS trước
      toast.update(toastId, { render: "Đang tải file lên IPFS..." });
      const added = await ipfs.add(file);
      
      // Kiểm tra quyền với staticCall
      toast.update(toastId, { render: "Đang kiểm tra quyền..." });
      await contract.addItem.staticCall(
        itemSku,
        itemName,
        itemBatchNumber || "",
        parseInt(itemQuantity),
        itemUnit || "",
        itemSupplier || "",
        added.path
      );
      
      toast.update(toastId, { render: "Đang gửi giao dịch nhập kho..." });
      const tx = await contract.addItem(
        itemSku,
        itemName,
        itemBatchNumber || "",
        parseInt(itemQuantity),
        itemUnit || "",
        itemSupplier || "",
        added.path
      );
      
      await tx.wait();
      await loadBlockchainData(contract, account);
      
      // Reset form
      setItemSku("");
      setItemName("");
      setItemBatchNumber("");
      setItemQuantity("");
      setItemUnit("");
      setItemSupplier("");
      setFile(null);
      
      toast.update(toastId, { render: "✅ Nhập kho thành công!", type: "success", isLoading: false, autoClose: 5000 });
    } catch (error) {
      console.error("Lỗi khi nhập kho:", error);
      
      // Xử lý lỗi chi tiết hơn
      let displayMessage = "❌ Giao dịch thất bại";
      
      if (error.reason) {
        displayMessage = `❌ ${error.reason}`;
      } else if (error.message) {
        if (error.message.includes("Unauthorized")) {
          displayMessage = '❌ Bạn không có quyền thực hiện hành động này';
        } else if (error.message.includes("SKU already exists")) {
          displayMessage = '❌ Mã SKU đã tồn tại! Vui lòng sử dụng mã SKU khác';
        } else if (error.message.includes("SKU is required")) {
          displayMessage = '❌ Mã SKU không được để trống';
        } else if (error.message.includes("user rejected")) {
          displayMessage = '❌ Bạn đã từ chối giao dịch';
        } else if (error.code === "CALL_EXCEPTION") {
          displayMessage = '❌ Lỗi khi gọi smart contract. Vui lòng kiểm tra lại thông tin';
        }
      }
      
      toast.update(toastId, { render: displayMessage, type: "error", isLoading: false, autoClose: 5000 });
    } finally {
      setLoading(false);
    }
  };

  const exportItem = async (id) => {
    const quantityStr = exportQuantities[id];
    if (!contract || !quantityStr || parseInt(quantityStr) <= 0) {
      toast.warn("⚠️ Nhập số lượng hợp lệ."); return;
    }
    const quantity = parseInt(quantityStr);
    const item = items.find(i => i.id === Number(id));
    if (item && quantity > item.quantity) {
      toast.error(`Số lượng xuất (${quantity}) vượt quá tồn kho (${item.quantity})!`); return;
    }
    setLoading(true);
    const toastId = toast.loading("Đang kiểm tra quyền và gửi giao dịch...");
    try {
      await contract.exportItem.staticCall(id, quantity);
      toast.update(toastId, { render: "Đang gửi giao dịch xuất kho..." });
      const tx = await contract.exportItem(id, quantity);
      await tx.wait();
      await loadBlockchainData(contract, account);
      setExportQuantities((prev) => ({ ...prev, [id]: "" }));
      toast.update(toastId, { render: "✅ Xuất kho thành công!", type: "success", isLoading: false, autoClose: 5000 });
    } catch (error) {
      console.error("Lỗi khi xuất kho:", error);
      const errorMessage = error.reason || (error.data ? error.data.message : "") || "Giao dịch thất bại.";
      let displayMessage = `❌ ${errorMessage}`;
      if (errorMessage.includes("Not enough quantity in stock")) {
        displayMessage = '❌ Lỗi từ Blockchain: Không đủ số lượng trong kho!';
      } else if (errorMessage.includes("Unauthorized")) {
        displayMessage = '❌ Lỗi: Bạn không có quyền thực hiện hành động này.';
      }
      toast.update(toastId, { render: displayMessage, type: "error", isLoading: false, autoClose: 5000 });
    } finally {
      setLoading(false);
    }
  };

  const handleExportQuantityChange = (id, value) => setExportQuantities((prev) => ({ ...prev, [id]: value }));
  const handleChangePage = (event, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (event) => { setRowsPerPage(parseInt(event.target.value, 10)); setPage(0); };

  const WalletButton = (
    <>
      {account ? (
        <>
          <Button color="primary" variant="outlined" onClick={handleMenuOpen} sx={{ textTransform: "none" }}>
            Ví: {`${account.slice(0, 6)}...${account.slice(-4)}`}
          </Button>
          <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
            <MenuItem onClick={disconnectWallet}>
              <LogoutIcon sx={{ mr: 1 }} fontSize="small" /> Đăng xuất
            </MenuItem>
          </Menu>
        </>
      ) : (
        <Button variant="contained" color="primary" onClick={connectWallet}>
          Kết nối ví
        </Button>
      )}
    </>
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <ToastContainer position="bottom-right" autoClose={5000} hideProgressBar={false} newestOnTop={false} closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover theme={mode}/>
      <Fade in timeout={500}>
        <div>
          {!account ? (
            <Box className={styles.connectContainer}>
              <Card className={styles.connectCard}>
                <img src="https://raw.githubusercontent.com/MetaMask/brand-resources/master/SVG/metamask-fox.svg" alt="MetaMask" className={styles.metamaskLogo} />
                <Typography variant="h5" gutterBottom>Kết nối ví MetaMask để bắt đầu</Typography>
                <Typography variant="body2" sx={{ mb: 3 }}>Hệ thống Quản lý Kho Blockchain yêu cầu kết nối ví để truy cập.</Typography>
                <Button variant="contained" color="primary" onClick={connectWallet} className={styles.connectButton}>🔗 Kết nối ngay</Button>
              </Card>
              <Typography className={styles.footerText}>© 2025 - Quản lý Kho Blockchain</Typography>
            </Box>
          ) : (
            <Routes>
              <Route path="/" element={<MainLayout mode={mode} toggleMode={toggleMode} isOwner={isOwner}>{WalletButton}</MainLayout>}>
                <Route index element={<Dashboard items={items} transactions={transactions} />} />
                <Route path="warehouse" element={
                  <WarehousePage
                    loading={loading}
                    items={items}
                    itemSku={itemSku}
                    setItemSku={setItemSku}
                    itemName={itemName}
                    setItemName={setItemName}
                    itemBatchNumber={itemBatchNumber}
                    setItemBatchNumber={setItemBatchNumber}
                    itemQuantity={itemQuantity}
                    setItemQuantity={setItemQuantity}
                    itemUnit={itemUnit}
                    setItemUnit={setItemUnit}
                    itemSupplier={itemSupplier}
                    setItemSupplier={setItemSupplier}
                    file={file}
                    captureFile={captureFile}
                    addItem={addItem}
                    exportItem={exportItem}
                    exportQuantities={exportQuantities}
                    handleExportQuantityChange={handleExportQuantityChange}
                    page={page}
                    rowsPerPage={rowsPerPage}
                    handleChangePage={handleChangePage}
                    handleChangeRowsPerPage={handleChangeRowsPerPage}
                    IPFS_GATEWAY={IPFS_GATEWAY}
                    isAuthorized={isAuthorized}
                  />
                } />
                <Route path="item/:itemId" element={<ItemDetailPage items={items} transactions={transactions} IPFS_GATEWAY={IPFS_GATEWAY} />} />
                <Route path="history" element={<HistoryPage transactions={transactions} items={items} />} />
                
                {isOwner && (
                  <Route
                    path="admin"
                    element={
                      <AdminPage
                        newManagerAddress={newManagerAddress}
                        setNewManagerAddress={setNewManagerAddress}
                        addManager={addManager}
                        removeManager={removeManager}
                        managers={managers}
                        loading={loading}
                      />
                    }
                  />
                )}
              </Route>
            </Routes>
          )}
        </div>
      </Fade>
    </ThemeProvider>
  );
}

export default App;