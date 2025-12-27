import { Kafka } from "kafkajs";

//intialized kafka
const kafka = new Kafka({
  clientId: 'insta-service',
  brokers: [process.env.KAFKA_BROKER || 'localhost:9092'],
});

//get producer
const producer = kafka.producer();

//connect to kafka
export const connectKafka = async() => {
    await producer.connect();
    console.log('kafka producer connected');
    
};

export const emitEvent = async (topic: string, message: object) => {
    await producer.send( {
        topic,
        messages : [{ value: JSON.stringify(message) }]
    } )
}