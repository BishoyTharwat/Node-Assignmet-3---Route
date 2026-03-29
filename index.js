const path = require('path');
const fs = require('fs');
const EventEmitter = require('events');
const http = require('http');
// A. Part1: Core Modules
// Q1: 
const fileStream = path.resolve('./big.txt');
const stream = fs.createReadStream(fileStream,{
    encoding:'utf-8'
})

stream.on('data',chunk => {
    console.log(chunk);
})
// ----------------------------------------------------
// Q2:
{/**
const sourceFile = path.resolve('./source.txt');
const destFile = path.resolve('./dest.txt');

const readSourceFile = fs.createReadStream(sourceFile,{
    encoding:'utf-8'
})
const writeFile = fs.createWriteStream(destFile);

readSourceFile.on('data',chunk => {
    console.log(chunk);
})

readSourceFile.pipe(writeFile);

writeFile.on('finish', () => {
    console.log('Finished');
});

readSourceFile.on('error', (err) => {
    console.log(err);
});  
*/}
    
// ----------------------------------------------------
// Q3:
const zlib = require('zlib');
const { json } = require('stream/consumers');
const sourceFile = path.resolve('./source.txt');
const destFile = path.resolve('./source.txt.gz');

const source = fs.createReadStream(sourceFile);

const zipped = zlib.createGzip();

const destination = fs.createWriteStream(destFile);

source
  .pipe(zipped)
  .pipe(destination)
  .on('finish', () => {
    console.log('Finished');
  })
  .on('error', (err) => {
    console.log(err);
  });

// ----------------------------------------------------
// Part2: Crud Operations
let usersFile = path.resolve('./users.json');

const serverCreateUser = http.createServer((req, res) => {
    
    const users = JSON.parse(fs.readFileSync(usersFile));

    if (req.url === '/user' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => {
            body += chunk;
        });
        req.on('end', () => {
            const user = JSON.parse(body);
            if (users.find(u => u.email === user.email)) {
                res.statusCode = 400;
                res.write('User already exists');
                res.end();
                return;
            }
            users.push(user);
            fs.writeFileSync(usersFile, JSON.stringify(users));
            res.statusCode = 201;
            res.end();
        });
    }
    if (req.url.startsWith('/user/') && req.method === 'PUT') {
        let id = req.url.split('/')[2];
        let body = '';
        req.on('data', chunk => {
            body += chunk;
        });
        req.on('end', () => {
            const user = JSON.parse(body);
            console.log(users, id);
            if (!users.find(u => u.id == id)) {
                res.statusCode = 404;
                res.write('User not found');
                res.end();
            }
            const updatedUsers = users.map(u => {
            if (u.id === parseInt(id)) {
                return user;
            }
            return u;
            });
            fs.writeFileSync(usersFile, JSON.stringify(updatedUsers));
            res.statusCode = 200; 
            res.end();
        });
    }
    if (req.url.startsWith('/user/') && req.method === 'DELETE') {
        let id = req.url.split('/')[2];
        console.log(id,typeof id, users[0].id, typeof users[0].id);
        const filteredUsers = users.filter(u => u.id !== JSON.parse(id));
        
        if (filteredUsers.length === users.length) {
            res.statusCode = 400;
            res.write('User not found');
            res.end();
            return
        }
        console.log(filteredUsers);
        fs.writeFileSync(usersFile, JSON.stringify(filteredUsers));
        res.write('User deleted');
        res.end();
    }
    if (req.url === '/users' && req.method === 'GET') {
        res.statusCode = 200;
        res.write(JSON.stringify(users));
        res.end();
    }
    if (req.url.startsWith('/user/') && req.method === 'GET') {
        let id = req.url.split('/')[2];
        const user = users.find(u => u.id === JSON.parse(id));
        if (!user) {
            res.statusCode = 404;
            res.write('User not found');
            res.end();
        }
        res.statusCode = 200;
        res.write(JSON.stringify(user));
        res.end();
    }
});
serverCreateUser.listen(8081);

// ----------------------------------------------------
// Part3:
// Q1: Event Loop 
// it is the way node works without blocking operations , it's single threaded so the thread is handled by the eventloop 
//  Ex : sync code will be excuted first the microtask queue will be excuted then the callback queue will be excuted

// Q2: Libuv
//  it is  library that is used to handle the event loop in node.js it is a c library that is used to handle the event loop by vreating 4 threads 

// Q3:
//  When app excute request, the app starts excuting the other code non blocking 
//  then the callback is pushed to event loop to be handled  in call back queue
// Then pushed to the call stack i nits order

// Q4: 
//      Call Stack: structure where the engine tracks function execution last in first out
//      Event Queue: Handle callbacks where first in first out and u have to wait
//      EventLoop:  The loop which check the call stack if empty satrts the event queue and to push the callbacks 


// Q5: 
//      Thrad pool are 4 threads supported by libuv to handle the tasks not supported by OS as crypto and files 
//      To change the number of threads:    export UV_THREADPOOL_SIZE= {NUMBER}


// Q6: 
// Blocking (Synchronous): This happens on the Main Thread. If you use fs.readFileSync, the Event Loop stops, and your API won't respond to other users until the file is read
// Non-Blocking (Asynchronous): for example fs.readFile and immediately moves to the next line of code It provides a callback/Promise that will be triggered later This keeps the Main Thread free to handle other incoming requests



