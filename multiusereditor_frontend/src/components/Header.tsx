import {AppBar, Avatar, Toolbar, Typography} from "@mui/material";

function Header() {
    return (
        <AppBar position="fixed" color="transparent"
            sx={{backgroundColor: '#00695c', color: '#fff' }}>
            <Toolbar>
                <Avatar
                    src="react.svg"
                    alt="Logo"
                    sx={{ marginRight: 2 }}
                >
                </Avatar>
                <Typography variant="h6" sx={{ flexGrow: 1 }}>
                    Shared Document App
                </Typography>
            </Toolbar>
        </AppBar>
    );
}

export default Header;