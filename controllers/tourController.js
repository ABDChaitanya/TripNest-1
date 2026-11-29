const Tour = require('./../models/tourModel');
const factory = require('./../controllers/handlerFactory');
const redis = require('./../utils/redis');
const APIFeatures = require('./../utils/apiFeatures');
const wishListedTours = [];
//exports.getAllTours = factory.getAll(Tour);
exports.getTour = factory.getOne(Tour);
exports.updateTour = factory.updateOne(Tour);
exports.deleteTour = factory.deleteOne(Tour);
exports.createTour = factory.createOne(Tour);

// exports.getAllTours = async (req, res, next) => {
//     try {
//         const cacheKey = `tours:{}`;
//         console.log('Cache key:', cacheKey);
//         console.log('Redis status:', redis?.status);
//         if (redis?.status === 'ready') {
//             try {
//                 const result = await redis.set(
//                     cacheKey,
//                     JSON.stringify(tours),
//                     'EX',
//                     3600
//                 );

//                 console.log('Redis SET result:', result);

//                 const storedData = await redis.get(cacheKey);

//                 console.log(
//                     'Redis verification:',
//                     storedData ? 'DATA STORED SUCCESSFULLY' : 'DATA NOT FOUND'
//                 );

//             } catch (error) {
//                 console.error('Redis write error:', error);
//             }
//         } else {
//             console.log('Redis is not ready:', redis?.status);
//         }

//         // Redis is only an optional cache; the database remains the source of truth.
//         const features = new APIFeatures(Tour.find(), req.query)
//             .filter()
//             .sort()
//             .search()
//             .paginate()
//             .limitFields();

//         const tours = await features.query;
//         if (redis?.status === 'ready') {
//             redis.set(cacheKey, JSON.stringify(tours), 'EX', 3600).catch((cacheError) => {
//                 console.warn('Redis cache write failed:', cacheError.message);
//             });
//         }
//         console.log('Serving tours from database');
//         res.status(200).json({
//             status: 'success',
//             source: 'database',
//             result: tours.length,
//             data: {
//                 tours
//             }
//         })
//     } catch (err) {
//         next(err);
//     }
// }
//////////////////////////////////////////
exports.getAllTours = async (req, res, next) => {
    try {
        const cacheKey = `tours:${JSON.stringify(req.query)}`;

        console.log('Cache key:', cacheKey);
        console.log('Redis status:', redis?.status);

        // 1. Check Redis cache
        if (redis?.status === 'ready') {
            try {
                console.log('Checking Redis key:', cacheKey);

                const cachedTours = await redis.get(cacheKey);

                console.log('Redis GET result:', cachedTours.length);
                console.log('Redis GET status:', redis.status);

                if (cachedTours) {
                    console.log('Serving tours from Redis cache');

                    const tours = JSON.parse(cachedTours);

                    return res.status(200).json({
                        status: 'success',
                        source: 'cache',
                        result: tours.length,
                        data: { tours }
                    });
                }
            } catch (error) {
                console.warn('Redis cache read failed:', error.message);
            }
        }

        // 2. Fetch tours from MongoDB
        const features = new APIFeatures(Tour.find(), req.query)
            .filter()
            .sort()
            .search()
            .paginate()
            .limitFields();

        const tours = await features.query;

        // 3. Store tours in Redis
        if (redis?.status === 'ready') {
            try {
                const result = await redis.set(
                    cacheKey,
                    JSON.stringify(tours),
                    'EX',
                    3600
                );

                console.log('Redis SET result:', result);
            } catch (error) {
                console.warn('Redis cache write failed:', error.message);
            }
        }

        // 4. Send database response
        console.log('Serving tours from database');

        res.status(200).json({
            status: 'success',
            source: 'database',
            result: tours.length,
            data: { tours }
        });

    } catch (err) {
        next(err);
    }
};