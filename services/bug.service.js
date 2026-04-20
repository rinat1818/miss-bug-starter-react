import fs from 'fs'

var bugs = JSON.parse(fs.readFileSync('data/bugs.json', 'utf8'))

export const bugService = {
    query,
    getById,
    remove,
    save
}

// function query() {
//     return Promise.resolve(bugs)
// }

const PAGE_SIZE = 3

function query(filterBy = {}) {
    let filteredBugs = [...bugs]

    if (filterBy.txt) {
        const regExp = new RegExp(filterBy.txt, 'i')
        filteredBugs = filteredBugs.filter(bug => regExp.test(bug.title))
    }

    if (filterBy.minSeverity) {
        filteredBugs = filteredBugs.filter(bug => bug.severity >= +filterBy.minSeverity)
    }

    if (filterBy.labels) {
        filteredBugs = filteredBugs.filter(bug =>
            bug.labels.some(label => filterBy.labels.includes(label)))
    }
     if (filterBy.sortBy) {
        const sortDir = filterBy.sortDir === '-1' ? -1 : 1
        filteredBugs = filteredBugs.sort((a, b) => {
            if (a[filterBy.sortBy] < b[filterBy.sortBy]) return -1 * sortDir
            if (a[filterBy.sortBy] > b[filterBy.sortBy]) return 1 * sortDir
            return 0
        })
    }

    if (filterBy.pageIdx !== undefined) {
        const startIdx = filterBy.pageIdx * PAGE_SIZE
        filteredBugs = filteredBugs.slice(startIdx, startIdx + PAGE_SIZE)
    }

    return Promise.resolve(filteredBugs)
}


function getById(bugId) {
    const bug = bugs.find(bug => bug._id === bugId)
    if (!bug) return Promise.reject('Bug not found')
    return Promise.resolve(bug)
}


function remove(bugId) {
    const idx = bugs.findIndex(bug => bug._id === bugId)
    if (idx === -1) return Promise.reject('Bug not found')
    bugs.splice(idx, 1)
    return _saveBugs()
}

function save(bug) {
    if (bug._id) {
        const idx = bugs.findIndex(b => b._id === bug._id)
        bugs[idx] = bug
    } else {
        bug._id = Math.random().toString(36).slice(2)
        bug.createdAt = Date.now()
        bugs.push(bug)
    }
    return _saveBugs().then(() => bug)
}
function _saveBugs() {
    return new Promise((resolve, reject) => {
        fs.writeFile('data/bugs.json', JSON.stringify(bugs, null, 2), (err) => {
            if (err) reject(err)
            else resolve()
        })
    })
}