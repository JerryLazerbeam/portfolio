

function isAdmin(req, res, next) {

    if(req.session.admin) {
        return next()
    }

    res.redirect("/admin/login")

}

module.exports = isAdmin