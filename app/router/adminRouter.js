const express= require('express');
const AdminController = require('../controller/adminController');
const AdminAuth = require('../middleware/adminAuth');
const AuthCheck = require('../middleware/authCheck');
const ManagerAuth = require('../middleware/managerAuth');
const ImageUpload = require('../helper/imgUpload');
const AccessTokenCheck = require('../middleware/renewAccessToken');

const route=express.Router()

route.get('/', AdminController.home)
route.get('/signup', AdminController.signUp)
route.post('/register', ImageUpload.single('image'), AdminController.register)
route.get('/adduser', AccessTokenCheck, AuthCheck, AdminAuth, AdminController.addUser)
route.post('/adduserregister', AccessTokenCheck, AuthCheck, AdminAuth, ImageUpload.single('image'), AdminController.addUserregister)
route.get('/login', AdminController.login)
route.post('/logedin', AdminController.Login)
route.get('/list', AccessTokenCheck, AuthCheck, AdminAuth, AdminController.userList)
route.get('/managerlist', AccessTokenCheck, AuthCheck, ManagerAuth, AdminController.userListManager)
route.get('/approveuser/:id', AccessTokenCheck, AuthCheck, AdminAuth, AdminController.approveUser)
route.get('/deleteuser/:id', AccessTokenCheck, AuthCheck, AdminAuth, AdminController.deleteUser)
route.get('/dashboard', AccessTokenCheck, AuthCheck, AdminController.dashboard)
route.get('/profile', AccessTokenCheck, AuthCheck, AdminController.profile)
route.get('/edit/:id', AccessTokenCheck, AuthCheck, AdminController.edit)
route.post('/edit/user', AccessTokenCheck, AuthCheck, ImageUpload.single('image'), AdminController.editUser)
route.get('/admin/edit/:id', AccessTokenCheck, AuthCheck, AdminAuth, AdminController.editAdmin)
route.post('/admin/edit/user', AccessTokenCheck, AuthCheck, AdminAuth, ImageUpload.single('image'), AdminController.editUserAdmin)
route.get('/manager/edit/:id', AccessTokenCheck, AuthCheck, ManagerAuth, AdminController.editManager)
route.post('/manager/edit/user', AccessTokenCheck, AuthCheck, ManagerAuth, ImageUpload.single('image'), AdminController.editUserManager)
route.get('/logout', AdminController.logout)

module.exports = route


