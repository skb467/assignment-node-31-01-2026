const express= require('express');
const AdminController = require('../controller/adminController');
const AdminAuth = require('../middleware/adminAuth');
const AuthCheck = require('../middleware/authCheck');
const ImageUpload = require('../helper/imgUpload');
const AccessTokenCheck = require('../middleware/renewAccessToken');

const route=express.Router()

route.get('/', AdminController.home)
route.get('/signup', AdminController.signUp)
route.post('/register', ImageUpload.single('image'), AdminController.register)
route.get('/login', AdminController.login)
route.post('/logedin', AdminController.Login)
route.get('/adduser', AccessTokenCheck, AuthCheck, AdminAuth, AdminController.addUser)
route.post('/adduserregister', AccessTokenCheck, AuthCheck, AdminAuth, ImageUpload.single('image'), AdminController.addUserregister)
route.get('/list', AccessTokenCheck, AuthCheck, AdminAuth, AdminController.userList)
route.get('/deleteuser/:id', AccessTokenCheck, AuthCheck, AdminAuth, AdminController.deleteUser)
route.get('/dashboard', AccessTokenCheck, AuthCheck, AdminController.dashboard)
route.get('/profile', AccessTokenCheck, AuthCheck, AdminController.profile)
route.get('/edit/:id', AccessTokenCheck, AuthCheck, AdminController.edit)
route.post('/edit/user', AccessTokenCheck, AuthCheck, ImageUpload.single('image'), AdminController.editUser)
route.get('/admin/edit/:id', AccessTokenCheck, AuthCheck, AdminAuth, AdminController.editAdmin)
route.post('/admin/edit/user', AccessTokenCheck, AuthCheck, AdminAuth, ImageUpload.single('image'), AdminController.editUserAdmin)
route.get('/logout', AdminController.logout)

route.get('/addblog', AccessTokenCheck, AuthCheck, AdminController.addBlog)
route.post('/addingblog', AccessTokenCheck, AuthCheck, ImageUpload.single('blogImage'), AdminController.addingBlog)
route.get('/myblogs', AccessTokenCheck, AuthCheck, AdminController.myBlogs)
route.get('/deleteuserblog/:id', AccessTokenCheck, AuthCheck, AdminController.deleteUserBlog)
route.get('/deleteblog/:id', AccessTokenCheck, AuthCheck, AdminController.deleteBlog)
route.get('/editblog/:id', AccessTokenCheck, AuthCheck, AdminController.editBlog)
route.post('/updateblog', AccessTokenCheck, AuthCheck, ImageUpload.single('blogImage'), AdminController.updateBlog)
route.get('/blog', AdminController.blog)
route.get('/allblog', AccessTokenCheck, AuthCheck, AdminAuth, AdminController.allBlog)


module.exports = route


