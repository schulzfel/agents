## Getting Started

Welcome to rate-gate! In this guide, we'll walk you through everything you need to know to get up and running with rate limiting in your Node.js application. Rate limiting is a super important part of building robust, production-ready APIs, and we've worked really hard to make rate-gate the simplest and most powerful option out there. Let's dive in!

### Installation

First things first, you'll need to install the package. We publish to npm, so you can simply run the following command in your project directory. Note that rate-gate requires Node.js version 18 or later, because it makes use of some newer APIs under the hood. If you're on an older version of Node, you'll unfortunately need to upgrade before you can use rate-gate.

```
npm install rate-gate
```

Of course, if you prefer pnpm or yarn, those work just as well! Just use `pnpm add rate-gate` or `yarn add rate-gate` instead.

### Your First Rate Limiter

Now for the fun part. Creating a rate limiter is incredibly easy. All you need to do is import the `RateGate` class and create a new instance, passing in some options. The two most important options are `limit`, which is the maximum number of requests allowed in the window, and `window`, which is how long the window lasts. The window can be given as a number of milliseconds, or as a human-readable string like "1m" or "30s" or "2h" (we support s, m, h and d units). If you don't specify a window, it defaults to one minute, and if you don't specify a limit, it defaults to 60 requests. So the default is basically 60 requests per minute, which is a pretty reasonable starting point for most APIs.

```js
import { RateGate } from "rate-gate";

const gate = new RateGate({ limit: 100, window: "1m" });
```

Once you've got your gate, you can check whether a given key (usually a user ID or an IP address) is allowed to make a request by calling the `consume` method. This method is async, and it returns a result object. The result object has an `allowed` boolean telling you whether the request should go through, a `remaining` number telling you how many requests are left in the current window, and a `resetAt` property which is a Date telling you when the window will reset. If the request is not allowed, there's also a `retryAfter` property, which is the number of milliseconds the client should wait before trying again. It's worth noting that `consume` always consumes one token by default, but you can pass a second argument to consume more than one, which is handy for weighted endpoints where some operations are more expensive than others.

```js
const result = await gate.consume("user:42");
if (!result.allowed) {
  console.log(`Try again in ${result.retryAfter}ms`);
}
```

One important thing to be aware of: if you try to consume more tokens than the limit allows in a single call (for example, consuming 101 tokens when the limit is 100), rate-gate will throw a `RangeError` rather than returning `allowed: false`, because such a request could never succeed regardless of the window state. We think this is the right behaviour because it almost always indicates a programming error.

### Choosing a Store

By default, rate-gate keeps all its state in memory. This is great for getting started and for single-process applications, but of course it means that if you're running multiple instances of your app (which you probably are in production!), each instance will have its own independent counters, which kind of defeats the purpose. For that reason, we also ship a Redis store and a Postgres store. To use one of them, you simply pass a `store` option when creating your gate. The Redis store takes any ioredis-compatible client, and the Postgres store takes a `pg` Pool and a table name (the table is created automatically on first use if it doesn't exist, as long as the connecting role has CREATE permission). The memory store accepts a `maxKeys` option (defaulting to 10,000) and evicts the least recently used keys once that limit is reached, so memory usage stays bounded even if you get a lot of unique keys.

```js
import { RateGate, RedisStore } from "rate-gate";
import Redis from "ioredis";

const gate = new RateGate({
  limit: 100,
  window: "1m",
  store: new RedisStore(new Redis(process.env.REDIS_URL)),
});
```

Please keep in mind that the Redis store uses a Lua script to make the consume operation atomic, so it requires Redis 2.6 or later, and it will not work with Redis Cluster unless all keys for a given gate hash to the same slot (you can achieve this by giving your gate a `prefix` containing a hash tag like `{ratelimit}`).

### Using It With Express

Most people are using rate-gate with Express, so we've included a handy middleware helper. You just import `expressMiddleware` and pass it your gate, and it will take care of everything: it calls `consume` with a key derived from the request, sets the standard `RateLimit-Limit`, `RateLimit-Remaining` and `RateLimit-Reset` headers on every response, and when a request is rejected it responds with a 429 status and a `Retry-After` header. By default the key is the client's IP address as reported by `req.ip`, so make sure you've configured Express's `trust proxy` setting correctly if you're behind a load balancer, otherwise every request will look like it comes from the same IP and your users will all share one limit! You can override how the key is derived by passing a `keyGenerator` function in the middleware options; it receives the request and should return a string.

```js
import express from "express";
import { RateGate, expressMiddleware } from "rate-gate";

const app = express();
const gate = new RateGate({ limit: 100, window: "1m" });

app.use(expressMiddleware(gate, { keyGenerator: (req) => req.user?.id ?? req.ip }));
```

And that's it! You're now rate limiting like a pro. Head over to the API reference section below to learn about all the other options, or check out the examples folder for more complete sample applications. Happy limiting!
