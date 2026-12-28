const User = require('../models/user');
const fs = require('fs');
const path = require('path');
module.exports.profile = async function(req, res) {
    // res.end('<h1> User Profile</h1>');
    try {
        const user = await User.findById(req.params.id);

        return res.render('user_profile', {
            title: "User Profile",
            profile_user: user

        });
    } catch (err) {
        console.log('error in redirecting profile page', err);
        return;
    }

}

//update controller 
module.exports.update = async function(req, res) {
        if (req.user.id = req.params.id) {
            try {

                const user = await User.findById(req.params.id, req.body);
                User.uploadedAvatar(req, res, function(err) {
                    if (err) {
                        console.log('multer error', err);
                    }
                    // console.log(req.file);
                    user.name = req.body.name;
                    user.email = req.body.email;
                    if (req.file) {
                        if (user.avatar) {
                            fs.unlinkSync(path.join(__dirname, '..', user.avatar));
                        }
                        //this is saving the path of the uploaded file into the avatar field in the user
                        user.avatar = User.avatarPath + '/' + req.file.filename;
                    }
                    user.save();
                    return res.redirect('back');
                });
                // req.flash('success', 'Information Updated!');
                // return res.redirect('back');
                // }
            } catch (err) {
                req.flash('error', 'Error in updating the information!');
                return res.status(401).send('Unauthorized');
            }
        }
    }
    //render the sign up page
module.exports.signup = function(req, res) {

        if (req.isAuthenticated()) {
            return res.redirect('/users/profile');
        }
        return res.render('user_sign_up', {
            title: "Codeial | Sign Up"
        })
    }
    //render the sign in page
module.exports.signin = function(req, res) {

    if (req.isAuthenticated()) {
        return res.redirect('/users/profile');
    }
    return res.render('user_sign_in', {
        title: "Codeial | Sign In"
    })
}

//get the sign up data
module.exports.create = async function(req, res) {
        if (req.body.password != req.body.confirm_password) {
            return res.redirect('back');
        }

        try {
            const user = await User.findOne({ email: req.body.email });
            if (!user) {
                try {
                    const newUser = await User.create(req.body);
                    return res.redirect("/users/sign-in");
                } catch (err) {
                    console.log("error in creating user while signing up");
                    return res.redirect("back");
                }

            } else {
                return res.redirect('back');
            }
        } catch (error) {
            console.log("error in finding user in signing up");
            return;
        }


    }
    //Sign in and create session for the user
module.exports.createSession = function(req, res) {
    req.flash('success', 'Logged In Succesfully');
    return res.redirect('/');
}

module.exports.destroySession = function(req, res) {
    req.logout(function(err) {
        if (err) {
            console.log('error in log out in destroy session ');
            return;
        }
        //res.redirect('/');
    }); //passport gives this function
    req.flash('success', 'You have logged out succesfully!');
    return res.redirect('/');
}