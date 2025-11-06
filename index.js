const express = require('express')
const mysql2 = require('mysql2/promise')

const conn = mysql2.createPool({
    host:"localhost",
    user: "root",
    password:"",
    database:"software escolar"
})

const app = express()
app.use(express.json())

const PORT = 3000
app.listen(PORT)

app.get("/", (req, res) =>{
    res.json({
        rotas:{
            "/":"Get",
            "/login":"Post"
        }
    })
})

app.post("/login", async (req, res) =>{
    let auth = false
    const {usuario, senha} = req.body
    const clienteIP = req.ip
    
    const sql = "SELECT * FROM usuarios WHERE usuario = ? and senha = ? LIMIT 1;"

    try {
        const [rows] = await conn.query(sql, [usuario, senha])

        if(rows.length > 0){
            auth = true
        }

        const log = "Insert into log_login (usuario, ip, sql_executado, parametros, resultado) values (?,?,?,?,?)"

        const paramentros = JSON.stringify({usuario,senha})
        const resultado = auth ? `sucesso` : `falha`

        await conn.query(log, [usuario, clienteIP, sql, paramentros, resultado])

        res.json({
            isAuth: auth
        })
        }catch (error) {
            console.error(error)
            res.status(500).json({ erro: "Erro no servidor"})
        }
})