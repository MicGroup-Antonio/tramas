var config = require('./config.json')

process.env.PGUSER = config.pguser
process.env.PGHOST = config.pghost
process.env.PGPASSWORD = config.pgpassword
process.env.PGDATABASE = config.pgdatabase
process.env.PGPORT = config.pgport

var mqtt = require('mqtt')
var mqttclient  = mqtt.connect(config.serverMQTT)
var pg = require("pg");
var pool = new pg.Pool()


function inserta(topic,trama){

        const { Pool, Client } = require('pg')

        // pools will use environment variables
        // for connection information
        const pool = new Pool()

        var strSQL = 'INSERT into trm_avant.complete_plot ( value, discriminator, status, plot_date  ) VALUES($1, $2, $3, now()) RETURNING id'
        var valores = [ trama, config.arrDiscriminator[topic] ,'N' ]
        console.log(strSQL)
        console.log(valores)

        pool.query(strSQL, valores, (err, res) => {
                if (!err){
                                console.log('inserción correcta')
                        }else{
                                console.log('inserción Incorrecta')
                                var fs = require('fs');
                                fs.appendFile('./log',topic +";"+ trama +";"+ config.arrDiscriminator[topic]+ ";"+ Date.now() + ";"+err.code +"\n" , function (err) {
                                        if (err) throw err;
                                });
                        }
                pool.end()
        })
}

mqttclient.on('connect', function () {
    mqttclient.subscribe(config.topic, { qos: 2 })
})

mqttclient.on('message', function (topic, message) {
  // message is Buffer
  inserta(topic,message)
})

console.log("subcrito a " + config.topic)
