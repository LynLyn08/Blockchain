// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.9;

/**
 * @title Warehouse
 * @dev Contract quản lý kho hàng với hệ thống phân quyền Owner/Manager.
 */
contract Warehouse {
    // --- BIẾN TRẠNG THÁI ---
    address public owner;
    uint public nextItemId;
    mapping(address => bool) public managers;

    // --- THÊM MỚI: Mảng để lưu danh sách địa chỉ manager ---
    address[] public managerList;

    // --- CẤU TRÚC DỮ LIỆU ---
    struct Item {
        uint id;
        string sku;          // Mã SKU unique
        string name;         // Tên sản phẩm
        string batchNumber;  // Số lô sản xuất
        uint quantity;
        string unit;         // Đơn vị tính (kg, cái, thùng...)
        string supplier;     // Nhà cung cấp
        string ipfsHash;
        uint createdAt;      // Timestamp tạo
    }

    struct Transaction {
        uint transactionId;
        uint itemId;
        string action;
        uint quantityChange;
        address actor;
        uint timestamp;
    }

    // --- BIẾN LƯU TRỮ ---
    mapping(uint => Item) public items;
    mapping(string => bool) public skuExists; // Kiểm tra SKU trùng
    Transaction[] public transactionHistory;

    // --- MODIFIERS ---
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can perform this action");
        _;
    }

    modifier onlyAuthorized() {
        require(msg.sender == owner || managers[msg.sender], "Unauthorized: Caller is not the owner or a manager");
        _;
    }

    // --- SỰ KIỆN ---
    event ItemAdded(uint id, string sku, string name, uint quantity, string ipfsHash);
    event ItemExported(uint id, uint quantityExported);
    event ManagerAdded(address indexed manager);
    event ManagerRemoved(address indexed manager);

    // --- HÀM KHỞI TẠO ---
    constructor() {
        owner = msg.sender;
    }

    // --- CÁC HÀM QUẢN LÝ VAI TRÒ ---

    /**
     * @dev Thêm một địa chỉ mới vào vai trò Manager.
     * Thêm địa chỉ vào cả mapping và mảng.
     */
    function addManager(address _managerAddress) public onlyOwner {
        require(_managerAddress != address(0), "Invalid address");
        require(!managers[_managerAddress], "Address is already a manager");
        managers[_managerAddress] = true;
        managerList.push(_managerAddress); // Thêm vào mảng
        emit ManagerAdded(_managerAddress);
    }

    /**
     * @dev Xóa một địa chỉ khỏi vai trò Manager.
     *  Xóa địa chỉ khỏi cả mapping và mảng.
     */
    function removeManager(address _managerAddress) public onlyOwner {
        require(managers[_managerAddress], "Address is not a manager");
        managers[_managerAddress] = false;

        // Tìm và xóa địa chỉ khỏi mảng `managerList`
        for (uint i = 0; i < managerList.length; i++) {
            if (managerList[i] == _managerAddress) {
                // Thay thế phần tử cần xóa bằng phần tử cuối cùng
                managerList[i] = managerList[managerList.length - 1];
                // Xóa phần tử cuối cùng khỏi mảng
                managerList.pop();
                break;
            }
        }
        emit ManagerRemoved(_managerAddress);
    }

    // --- HÀM CHỨC NĂNG KHO HÀNG ---
    function addItem(
        string memory _sku,
        string memory _name,
        string memory _batchNumber,
        uint _quantity,
        string memory _unit,
        string memory _supplier,
        string memory _ipfsHash
    ) public onlyAuthorized {
        require(bytes(_sku).length > 0, "SKU is required");
        require(!skuExists[_sku], "SKU already exists");
        require(_quantity > 0, "Quantity must be greater than 0");
        
        uint itemId = nextItemId;
        items[itemId] = Item({
            id: itemId,
            sku: _sku,
            name: _name,
            batchNumber: _batchNumber,
            quantity: _quantity,
            unit: _unit,
            supplier: _supplier,
            ipfsHash: _ipfsHash,
            createdAt: block.timestamp
        });
        
        skuExists[_sku] = true;
        nextItemId++;
        
        transactionHistory.push(Transaction(
            transactionHistory.length, 
            itemId, 
            "NHAP_KHO", 
            _quantity, 
            msg.sender, 
            block.timestamp
        ));
        
        emit ItemAdded(itemId, _sku, _name, _quantity, _ipfsHash);
    }

    function exportItem(uint _id, uint _quantity) public onlyAuthorized {
        require(items[_id].quantity >= _quantity, "Not enough quantity in stock");
        items[_id].quantity -= _quantity;
        transactionHistory.push(Transaction(transactionHistory.length, _id, "XUAT_KHO", _quantity, msg.sender, block.timestamp));
        emit ItemExported(_id, _quantity);
    }

    // --- CÁC HÀM GETTER ---
    function getTransactionHistory() public view returns (Transaction[] memory) {
        return transactionHistory;
    }

    // --- THÊM MỚI: Hàm để lấy toàn bộ danh sách manager ---
    function getAllManagers() public view returns (address[] memory) {
        return managerList;
    }
}