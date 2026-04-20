// import fs from 'fs'
import { bugService } from './services/bug.service.js'
import express from 'express' 
import path from 'path'

const app = express() 
app.use(express.static('public'))
app.use(express.json())
// const bugs = JSON.parse(fs.readFileSync('data/bugs.json', 'utf8'))
//    app.get('/api/bug', (req, res) => {
//     bugService.query()
//         .then(bugs => res.send(bugs))
//         .catch(err => res.status(400).send(err))
// })
app.get('/api/bug', (req, res) => {
    const filterBy = {
        txt: req.query.txt,
        minSeverity: req.query.minSeverity,
        labels: req.query.labels,
        sortBy: req.query.sortBy,
        sortDir: req.query.sortDir,
        pageIdx: req.query.pageIdx
    }
    bugService.query(filterBy)
        .then(bugs => res.send(bugs))
        .catch(err => res.status(400).send(err))
})
app.get('/api/bug/save', (req, res) => {
    const { _id, title, description, severity } = req.query
    const bug = { _id, title, description, severity: +severity }
    bugService.save(bug)
        .then(savedBug => res.send(savedBug))
        .catch(err => res.status(400).send(err))
})

app.get('/api/bug/:bugId', (req, res) => {
    bugService.getById(req.params.bugId)
        .then(bug => res.send(bug))
        .catch(err => res.status(404).send(err))
})

app.get('/api/bug/:bugId/remove', (req, res) => {
    bugService.remove(req.params.bugId)
        .then(() => res.send('Bug removed'))
        .catch(err => res.status(400).send(err))
})
app.get('{*splat}', (req, res) => {
    res.sendFile(path.resolve('public/index.html'))
})
// app.use(express.static('.'))

app.get('/mm', (req, res) => res.send('Hello there')) 
app.listen(3030, () => console.log('Server ready at port 3030')) 