import './App.css'
import { useEffect, useMemo, useState } from 'react'

/*
  To do:
  - Generate new snake upon crashing into wall or self
  - Create git repo here and figure out how to push up to github (instead of reverse)
  - Center window and make responsive?
  - Adjust styling issues (snake and apple don't align for some reason)
*/

/**
 * 
 * Bugs:
 * - weird issues where direction-change lags
 */

const mapStateValues = {
  Empty: 0,
  Snake: 1,
  Apple: 2
}

const blockCount = 32
const blockSize = 32
let snake = generateSnake()
let apple = generateApple()

function App() {
  const windowSize = blockCount * blockSize

  // This is used to render the map
  const [mapState, setMapState] = useState(() => generateNewMap())

  useEffect(() => {
    const speed = 100 //milliseconds
    let elapsed = 0
    let lastTimestamp = 0
    function animate(timestamp) {
      if (lastTimestamp === 0) lastTimestamp = timestamp
      if (elapsed >= speed) {
        elapsed = 0
        const { body, directionQueue, lastDirection } = snake

        // Update head
        const head = body[0]
        let lastNode = [...head] // deep copy
        const direction = directionQueue.length > 0 ? directionQueue.shift() : lastDirection
        head[0] += direction[0]
        head[1] += direction[1]
        snake.lastDirection = direction

        // Update tail
        for (let i = 1; i < body.length; i++) {
          const currentNode = body[i]
          const temp = [...currentNode]
          currentNode[0] = lastNode[0]
          currentNode[1] = lastNode[1]
          lastNode = temp
        }

        // Check if apple has been eaten
        if (head[0] === apple[0] && head[1] === apple[1]) {
          apple = generateApple()
          body.push(lastNode)
        }

        // Check for collisions
        if (head[0] < 0 || head[0] >= blockCount || head[1] < 0 || head[1] >= blockCount) {
          snake = generateSnake()
        } else {
          const snakeSet = new Set()

          for (let i = 0; i < body.length; i++) {
            const node = body[i]
            if (snakeSet.has(`${node[0]},${node[1]}`)) {
              snake = generateSnake()
              break
            } else {
              snakeSet.add(`${node[0]},${node[1]}`)
            }
          }
        }

        setMapState(generateNewMap())
      } else {
        elapsed += timestamp - lastTimestamp
        lastTimestamp = timestamp
      }
      requestAnimationFrame(animate)
    }

    requestAnimationFrame(animate)

    window.addEventListener('keydown', (ev) => {
      const { directionQueue, lastDirection } = snake
      if (directionQueue.length > 2) return
      const direction = directionQueue.length > 0 ? directionQueue[directionQueue.length - 1] : lastDirection
      switch (ev.key) {
        case 'ArrowUp':
        case 'w':
          if (direction[0] !== 0) return // Prevent moving in the same, or opposite direction
          directionQueue.push([-1, 0])
          break
        case 'ArrowDown':
        case 's':
          if (direction[0] !== 0) return
          directionQueue.push([1, 0])
          break
        case 'ArrowLeft':
        case 'a':
          if (direction[1] !== 0) return
          directionQueue.push([0, -1])
          break
        case 'ArrowRight':
        case 'd':
          if (direction[1] !== 0) return
          directionQueue.push([0, 1])
          break
      }
    }, false)
  }, [])

  return (
    <div className="window" style={{ width: windowSize + 'px', height: windowSize + 'px' }}>
      {
        mapState.map((rows, rowIndex) => {

          return rows.map((value, colIndex) => {
            switch (value) {
              case mapStateValues.Empty:
                break;
              case mapStateValues.Snake:
                return <div key={`${rowIndex},${colIndex}`} className="snake" style={{ left: blockSize * colIndex + 'px', top: blockSize * rowIndex, width: blockSize + 'px', height: blockSize + 'px' }}></div>
              case mapStateValues.Apple:
                return <div key={`${rowIndex},${colIndex}`} className="apple" style={{ left: blockSize * colIndex + 'px', top: blockSize * rowIndex, width: blockSize + 'px', height: blockSize + 'px' }}></div>
            }
          })
        })
      }      
    </div>
  )
}

function generateNewMap() {

  let map = []
  const snakeMap = new Map(snake.body.map((value) => [`${value[0]},${value[1]}`, value]))

  for (let i = 0; i < blockCount; i++) {
    map.push([])
    for (let j = 0; j < blockCount; j++) {
      // Check apple position first
      if (i === apple[0] && j === apple[1]) {
        map[i][j] = mapStateValues.Apple
      } else {
        const snakePosition = snakeMap.get(`${i},${j}`)
        if (snakePosition === undefined) {
          map[i][j] = mapStateValues.Empty
        }
        else if (i === snakePosition[0] && j === snakePosition[1]) {
          map[i][j] = mapStateValues.Snake
        }
      }
    }
  }

  return map
}

function generateSnake() {
  // TODO: generate random snake location
  return {
    body: [[2, 2], [1, 2], [0, 2]],
    directionQueue: [],
    lastDirection: [1, 0]
  }
}

function generateApple() {
  const map = new Map(snake.body.map((value) => [`${value[0]},${value[1]}`, value]))
  let row = 0
  let col = 0

  do {
    row = Math.floor(Math.random() * blockCount)
    col = Math.floor(Math.random() * blockCount)
  } while (map.has(`${row},${col}`))

  return [row, col]
}

export default App
